"""An articulated adaptation of Mint's CC0 Hovering Hummingbird, in its own local axes."""

from pathlib import Path
from math import pi

import bmesh
import bpy
from mathutils import Matrix
import numpy as np

import duet as d
import remiges
from duet import ramp, unit, weight, bell
from plumage import blend, part, paint

# Local coordinate system: +X towards the bill and +Z towards the crown.
HEAD = np.array([0.239, 0, 0.483])
EYE = np.array([0.317, 0.095, 0.518])
TIP = np.array([0.664, 0, 0.588])


def seam(x):
    t = 0.66 - x
    return 0.588 - 0.142 * t - 0.521 * t * t


def import_model():
    """Retain the imported silhouette, mapping both the skin and groom onto it."""
    path = Path(__file__).with_name("assets") / "hovering-hummingbird.glb"
    existing = set(bpy.data.images)
    # The film stage is measured in centimetres. Import the metre-space
    # vertices at their numerical values before giving each bird its scale.
    units = bpy.context.scene.unit_settings
    scale = units.scale_length
    units.scale_length = 1.0
    bpy.ops.import_scene.gltf(filepath=str(path), merge_vertices=True)
    units.scale_length = scale
    (ob,) = [o for o in bpy.context.selected_objects if o.type == "MESH"]
    mesh = ob.data
    old = list(mesh.materials)
    mesh.materials.clear()
    for mat in old:
        if not mat.users:
            bpy.data.materials.remove(mat)
    for image in set(bpy.data.images) - existing:
        if not image.users:
            bpy.data.images.remove(image)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.00001)
    bm.transform(Matrix.Rotation(pi / 2, 4, "Z") @ ob.matrix_world)
    ob.matrix_world = Matrix.Identity(4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    bpy.context.view_layer.objects.active = ob
    modifier = ob.modifiers.new("Smooth imported facets", "SUBSURF")
    modifier.levels = 1
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    mesh = ob.data
    mesh.calc_loop_triangles()
    pts = np.empty(3 * len(mesh.vertices), "f")
    vn = np.empty_like(pts)
    faces = np.empty(3 * len(mesh.loop_triangles), np.int32)
    mesh.vertices.foreach_get("co", pts)
    mesh.vertices.foreach_get("normal", vn)
    mesh.loop_triangles.foreach_get("vertices", faces)
    original = remiges.undercoat(pts.reshape(-1, 3)), faces.reshape(-1, 3), vn.reshape(-1, 3)
    print(
        "CC0 base",
        path.name,
        tuple(a.shape for a in original),
        np.ptp(original[0], axis=0),
        flush=True,
    )
    assert 1.87 < np.ptp(pts.reshape(-1, 3)[:, 1]) < 1.92
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.meshes.remove(mesh)
    return original


def articulate(source):
    # In a locally flattened frame split only the front of the bill. Vertices
    # along each side of the cut are reused for its lining and the lower jaw
    # remains hinged to the original skin.
    pts, faces, _ = source
    tmp = bpy.data.meshes.new("Bill section")
    tmp.from_pydata(pts.tolist(), [], faces.tolist())
    bm = bmesh.new()
    bm.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)

    def section(point, axis, items):
        return bmesh.ops.bisect_plane(bm, dist=1e-7, plane_co=point, plane_no=axis, geom=items)

    pivot = 0.392
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    section((pivot, 0, 0), (1, 0, 0), geom)
    region = [f for f in bm.faces if f.calc_center_median().x > pivot]
    verts = {v for f in region for v in f.verts}
    for v in verts:
        v.co.z -= seam(v.co.x)
    edges = {e for f in region for e in f.edges}
    cutting = section((0, 0, 0), (0, 0, 1), list(verts) + list(edges) + region)

    def split(v):
        return v.co.x > pivot - 1e-6 and abs(v.co.z) < 2e-6

    cuts = [e for e in cutting["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    bottom = {
        f for f in bm.faces if f.calc_center_median().x > pivot and f.calc_center_median().z < 0
    }
    bmesh.ops.split_edges(bm, edges=cuts)
    jaw = {v for f in bottom for v in f.verts}
    edges = [e for e in bm.edges if e.is_boundary and all(split(v) for v in e.verts)]
    # Each cut is an open seam going from one commissure to the opposite
    # one. Close it back to the hinge and fill the two halves independently.
    borders = [
        [e for e in edges if (e.link_faces[0].calc_center_median().z < 0) == lower]
        for lower in (True, False)
    ]
    for border in borders:
        attached = {}
        for edge in border:
            for v in edge.verts:
                attached.setdefault(v, []).append(edge.other_vert(v))
        ends = [v for v in attached if len(attached[v]) == 1]
        if len(ends) != 2:
            raise ValueError("Broken bill seam in source geometry")
        chain = [ends[0]]
        while chain[-1] != ends[1]:
            chain.append(next(v for v in attached[chain[-1]] if len(chain) == 1 or v != chain[-2]))
            assert len(chain) <= len(attached)
        assert len(chain) == len(border) + 1
        cap = bm.faces.new(chain)
        cap.material_index = 1
        bmesh.ops.triangulate(bm, faces=[cap], ngon_method="BEAUTY")
    for v in bm.verts:
        if v.co.x > pivot - 1e-6:
            v.co.z += seam(v.co.x)
    bm.verts.index_update()
    mask = np.zeros(len(bm.verts), bool)
    mask[[v.index for v in jaw]] = True
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    out = bpy.data.meshes.new("Hummingbird / articulated")
    bm.to_mesh(out)
    bm.free()
    out.update()
    out.polygons.foreach_set("use_smooth", np.ones(len(out.polygons), bool))
    p = np.empty(3 * len(out.vertices), "f")
    out.vertices.foreach_get("co", p)
    p = p.reshape(-1, 3).astype(float)
    print("Lower mandible", len(jaw), "vertices", flush=True)
    return out, p, mask


def eye_field(p):
    x, y, z = np.moveaxis(p, -1, 0)
    u = (x - EYE[0]) * 0.85 - (np.abs(y) - EYE[1]) * 0.52
    w = z - EYE[2]
    return u, w, np.hypot(u, w * 1.075)


def livery(p, first):
    x, y, z = np.moveaxis(p, -1, 0)
    y = np.abs(y)
    u, w, r = eye_field(p)
    crown = np.array([0.021, 0.152, 0.384]) if first else np.array([0.038, 0.135, 0.331])
    blue = np.array([0.018, 0.091, 0.254])
    sky = np.array([0.216, 0.488, 0.888])
    dusk = np.array([0.011, 0.029, 0.077])
    cream = np.array([0.784, 0.829, 0.915])
    bib = np.array([0.918, 0.571, 0.027]) if first else np.array([0.145, 0.412, 0.82])
    # The breast curves away from the belly and into the side of the neck.
    front = x - 0.515 * z
    breast = ramp(front, 0.018, 0.231) * ramp(z, -0.341, -0.038)
    belly = blend(blue, sky, ramp(front, -0.126, 0.088))
    belly = blend(belly, cream, breast)
    belly = blend(belly, np.array([0.849, 0.642, 0.199]), 0.58 * bell(z, 0.002, 0.236) * breast)
    state = (x - 0.154) - 0.09 * (z - 0.4) - 1.06 * y
    throat = ramp(state, -0.047, 0.06) * ramp(z, 0.174, 0.274) * ramp(z, 0.515, 0.453)
    mantle = blend(blue, crown, ramp(z, 0.23, 0.54))
    mantle = blend(mantle, sky, 0.46 * bell(z, 0.61, 0.057))
    coat = blend(belly, mantle, ramp(z, 0.145, 0.422))
    coat = blend(coat, bib, throat)
    # A pale spot behind the eye, with a cool shadow along the cheek.
    mark = bell(x, 0.223, 0.078) * bell(z, 0.457 + 0.23 * (x - 0.235), 0.023)
    line = bell(z, 0.516 + 0.143 * (x - 0.317), 0.039) * ramp(x, 0.177, 0.262)
    coat = blend(coat, dusk, line)
    coat = blend(coat, cream, mark)
    coat = blend(coat, d.INK, ramp(r, 0.038, 0.023))
    wing = ramp(y, 0.178, 0.289)
    wingtone = blend(crown, np.array([0.153, 0.219, 0.366]), ramp(y, 0.341, 0.558))
    coat = blend(coat, wingtone, wing)
    feet = ramp(x, -0.088, 0.01) * ramp(z, -0.149, -0.223)
    coat = blend(coat, np.array([0.028, 0.037, 0.061]), feet)
    bill = ramp(x, 0.333, 0.407) * ramp(z, 0.412, 0.512)
    delta = z - seam(x)
    horn = blend(
        np.array([0.004, 0.007, 0.015]), np.array([0.031, 0.057, 0.084]), ramp(delta, -0.015, 0.026)
    )
    horn = blend(horn, d.INK, 0.94 * bell(delta, 0, 0.0032))
    return blend(coat, horn, bill)


class Bird:
    def __init__(self, first):
        self.singer = first
        self.sign = 1 if first else -1
        self.name = "Aurea / " if first else "Caelum / "
        self.scale = 3.60 if first else 3.381
        self.center = np.array([-1.697, -0.158, 0.119] if first else [1.69, 0.114, 0.663])
        self.rng = np.random.default_rng(549 if first else 951)
        self.root = part(self.name + "Pose")
        self.root.scale = (self.scale,) * 3

    def make(self, source):
        initial = set(bpy.context.scene.objects)
        raw, mesh, mask = source
        skin = part(self.name + "Skin", mesh.copy())
        skin.data.materials.append(d.plume)
        inside = bpy.data.materials.new(self.name + "Lining")
        inside.use_nodes = True
        inside.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (
            0.36,
            0.081,
            0.022,
            1,
        )
        skin.data.materials.append(inside)
        p = np.empty(len(skin.data.vertices) * 3, "f")
        skin.data.vertices.foreach_get("co", p)
        p = p.reshape(-1, 3)
        paint(skin.data, livery(p, self.singer) * 0.716)
        skin.shape_key_add(name="Rest")
        self.gape = skin.shape_key_add(name="Chirp")
        jaw = p.copy()
        amount = np.maximum(0, p[mask, 0] - 0.392)
        jaw[mask, 2] -= 0.156 * amount
        jaw[mask, 0] += 0.012 * amount
        self.gape.data.foreach_set("co", jaw.ravel())
        self.eyes()
        self.feathers(raw)
        remiges.cover(self)
        objects = set(bpy.context.scene.objects) - initial
        collection = bpy.data.collections.new(self.name.split(" /")[0])
        scene = bpy.context.scene
        scene.collection.children.link(collection)
        for ob in sorted(objects, key=lambda ob: ob.name):
            ob.parent = self.root
            ob.location = -HEAD
            collection.objects.link(ob)
            scene.collection.objects.unlink(ob)
        self.objects = objects

    def eyes(self):
        for sign in (-1, 1):
            n = unit(np.array([0.494, 0.854 * sign, 0.141]))
            along = unit(np.cross(n, [0, 0, 1]))
            high = unit(np.cross(along, n))
            axes = np.array([along, high, n])
            c = EYE * np.array([1, sign, 1])

            # Inset cornea and faint bronze limbus, beneath the brow.
            def iris(q):
                z = q[..., 2]
                x, y = q[..., 0], q[..., 1]
                flecks = 0.81 + 0.19 * np.sin(74 * np.arctan2(x, y) + np.sin(19 * x))
                ring = np.array([0.023, 0.012, 0.005]) * weight(flecks * (1 - 0.46 * y))
                iris = blend(ring, np.array([0.001, 0.0016, 0.003]), ramp(z, 0.445, 0.731))
                return iris

            d.sphere(
                self.name + "Eye",
                c - n * 0.00075,
                axes * weight([0.0198, 0.0178, 0.0091]),
                iris,
                d.cornea,
                80,
            )
            a = np.linspace(0.01, 2 * pi + 0.01, 106)
            path = (
                c
                + n * 0.000023
                + weight(0.01991 * np.cos(a)) * along
                + weight(0.01772 * np.sin(a)) * high
            )
            d.tube(
                self.name + "Orbital rim",
                path,
                0.00091 + 0.00074 * np.sin(a) ** 2,
                blend(d.INK, d.STEEL, 0.047 + 0.136 * np.maximum(0, -np.sin(a))),
                d.chitin,
                10,
            )
            a = self.rng.uniform(-pi, pi, 766)
            radial = weight(np.cos(a)) * along + weight(np.sin(a) * 0.924) * high
            radius = self.rng.uniform(0.01966, 0.0245, len(a))
            base = c + radial * weight(radius) + n * 0.00002
            tip = (
                base
                + radial * weight(self.rng.uniform(0.002, 0.009, len(a)))
                + n * self.rng.uniform(0.00012, 0.00298, (len(a), 1))
            )
            color = blend(d.INK, d.NAVY, self.rng.uniform(0.12, 0.971, len(a)))
            d.strands(
                self.name + "Eye fringe",
                d.stacker(base, (base + tip) * 0.5 + n * 0.00121, tip),
                color[:, None],
                np.array([0.00041, 0.000369, 0.00003]),
                d.down_mat,
            )

    def feathers(self, raw):
        import groom

        groom.coat(self, raw)
        groom.gorget(self, raw)
        groom.nares(self, raw)
