"""Periodic motion controls in exposure units (30 per second).

Both the camera dolly and the specimen use the same clock. The turn across the
loop boundary is interpolated just like the other turns, including velocity.
"""

from math import sin, cos, pi

PERIOD = 300
FLIGHT_PERIOD = 210


def specimen_time(t):
    """Integrate a smooth speed ramp for the close inspection of the wing.

    The full shot runs at 30 marks/s. Only the specimen slows down. The
    camera, focus and slit shutter each stay on their own continuous track.
    """

    def integral(x, width):
        if x < 0:
            return 0.0
        if x >= width:
            return x - width * 0.5
        u = x / width
        return width * u**3 * (1 - u * 0.5)

    t %= PERIOD
    delay = integral(t - 130, 44) - integral(t - 253, 34)
    return t - delay * (PERIOD - FLIGHT_PERIOD) / 118


def track(t, *points, period=PERIOD):
    """Cubic Hermite through cyclic marks, monotone between adjacent extrema."""
    t = (t - points[0][0]) % period + points[0][0]
    marks = [
        (points[-1][0] - period, points[-1][1]),
        *points,
        (points[0][0] + period, points[0][1]),
        (points[1][0] + period, points[1][1]),
    ]

    def tangent(a, b, c):
        left = (b[1] - a[1]) / (b[0] - a[0])
        right = (c[1] - b[1]) / (c[0] - b[0])
        return 2 * left * right / (left + right) if left * right > 0 else 0

    for i in range(1, len(marks) - 2):
        a, start = marks[i]
        b, end = marks[i + 1]
        if t <= b:
            x = (t - a) / (b - a)
            d0 = tangent(*marks[i - 1 : i + 2])
            d1 = tangent(*marks[i : i + 3])
            return (
                start
                + (end - start) * x * x * (3 - 2 * x)
                + (b - a) * x * (1 - x) * ((1 - x) * d0 - x * d1)
            )
    return points[-1][1]


# High and low reversal times. The load-bearing stroke is quicker than
# recovery. Slower strokes bridge the tracking shot and the bank on the exit.
BEATS = (
    (4, -9),
    (20, 51),
    (30, -13),
    (46, 42),
    (56, 0),
    (73, 32),
    (89, -8),
    (111, 35),
    (123, -9),
    (143, 56),
    (154, -12),
    (171, 43),
    (182, -4),
    (199, 47),
)


def action(t):
    t = specimen_time(t)
    arc = 2 * pi * t / FLIGHT_PERIOD

    def angle(frame):
        return track(frame, *BEATS, period=FLIGHT_PERIOD)

    stroke = angle(t)
    speed = (angle(t + 2.4) - angle(t - 2.4)) / 44.6
    lag = (angle(t + 1.7) - angle(t - 3.1)) / 44.6
    # Inboard motion leads the primaries. Elastic deflection peaks midway
    # through the stroke, with a soft return through neutral at each reversal.
    bend = -0.027 * lag
    return stroke, speed, bend, arc


def body(t):
    stroke, speed, _, arc = action(t)
    pitch = 12 + 6.5 * sin(arc * 2 + 0.47) + 6.3 * speed + 0.11 * (stroke - 17)
    bank = 13 * cos(arc + 0.31) - 6 * sin(arc * 3)
    course = 11 + 24 * sin(arc + 0.19) + 12 * sin(arc * 2 + 0.61)
    return pitch, bank, course
