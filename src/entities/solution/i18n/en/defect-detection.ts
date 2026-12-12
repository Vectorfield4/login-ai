export const defect_detectionEn = {
  ctaBanner: {
    title: "Launch CV acceptance on one building",
    text: "Send apartment plans and 20–30 acceptance videos. We'll build a pilot on one entrance in 4 weeks and show the difference in time and repeat visits.",
    buttonLabel: "Discuss the pilot",
  },
  navTitle: "Construction defect detection",
  title: "CV acceptance: finding finish defects from video",
  tagline:
    "Defects are found before the handover act: the foreman films the apartment on a phone, AI pins them to the plan and generates a protocol.",
  description:
    "We bring computer vision into apartment acceptance from subcontractors: finish defects are found from phone video, pinned to the plan and turned into a protocol with photo and coordinates. The subcontractor gets a work order, fixes and closes the defect with a re-shoot. Acceptance time drops from 70 to 25 minutes, repeat visits by 50%, 90% of apartments get an auto-protocol.",
  features: [
    {
      title: "Defects from phone video",
      text: "The foreman walks the apartment following app prompts; the phone camera captures the finish, AI finds scratches, chips, unevenness and standard violations.",
    },
    {
      title: "Pinning to the plan",
      text: "Each defect is pinned to the apartment plan: coordinate, room, standard. The protocol is generated automatically with photo and comment.",
    },
    {
      title: "Work order to subcontractor",
      text: "The subcontractor receives a work order with photo and deadline; closing the defect means a re-shoot, AI verifies the fix.",
    },
    {
      title: "Analytics by property",
      text: "Summary of defects by property and building: types, frequency, contractors. Helps control quality and delivery dates.",
    },
  ],
  processSteps: [
    {
      title: "Acceptance audit",
      text: "We review the current acceptance process, apartment plans, videos and protocols for a month. We define defect types and acceptance criteria.",
      processType: "requirements",
    },
    {
      title: "Pilot on one building",
      text: "We run the model on one entrance: the foreman films per checklist, AI generates the protocol. 4-week pilot, we compare accuracy and time.",
      processType: "prototyping",
    },
    {
      title: "Integration with accounting",
      text: "We connect to the defect tracking and document flow: work orders, acts, re-shoots. Role-based access.",
      processType: "integration",
    },
    {
      title: "Scale-up",
      text: "We roll out to the remaining buildings, build a defect library and quality reports by contractor.",
      processType: "deployment",
    },
  ],
  fitItems: [
    {
      title: "Flow of acceptances",
      text: "Dozens of apartments per month: the manual process can't keep up, automation is needed.",
      positive: true,
    },
    {
      title: "Subcontractors",
      text: "There are subcontractors and repeat visits for fixes ,  work orders and fix control save time.",
      positive: true,
    },
    {
      title: "Single apartments",
      text: "For one-off acceptances the automation effect is minimal.",
      positive: false,
    },
  ],
  precedents: [
    {
      title: "CV apartment acceptance",
      text: "Acceptance time dropped from 70 to 25 minutes, repeat visits by 50%, 90% of apartments get an auto-protocol.",
      metricValue: "25 min",
      metricLabel: "acceptance time",
    },
  ],
  faqItems: [
    {
      question: "Are special cameras needed?",
      answer: "No, the foreman's phone is enough. The model works on mobile video.",
    },
    {
      question: "What defects does the system find?",
      answer:
        "Scratches, chips, unevenness, finish standard violations. The list expands during the pilot for your property.",
    },
    {
      question: "How is a defect closed?",
      answer:
        "The subcontractor fixes and re-shoots; AI verifies the fix and closes the defect in the protocol.",
    },
    {
      question: "How long is the pilot?",
      answer: "4 weeks on one entrance or building, then scale-up.",
    },
  ],
  sections: [
    {
      title: "Validate cameras and inspection thresholds",
      items: [
        "Before launch, you select typical and difficult frames: a normal item, a known defect, glare, a dirty lens, and a stopped line. The team agrees which cases the system flags and which stay with the operator. Without that boundary, accuracy on a demo clip says little about a production shift.",
        "Next we check the camera angle, exposure, and lighting at the real line speed. Motion blur or new packaging changes how an item looks, so those conditions belong in the evaluation. If the camera cannot move, we design for the available angle and document its blind spots.",
        "You set the alert threshold with the process engineer. A low threshold sends more good items for another look; a high one can miss a subtle defect. For uncertain frames, the system stores the image and alert reason, while a staff member confirms the result under the agreed procedure.",
        "After the pilot, you receive the list of defect classes and camera conditions that were checked. A new product model, material, or line speed calls for another sample evaluation. We do not promise recognition of signals that were absent from the agreed data.",
      ],
    },

    {
      title: "What's included",
      items: [
        "Mobile app for the foreman with a checklist",
        "Finish defect recognition model",
        "Pinning defects to the apartment plan",
        "Auto-generation of protocol with photos and coordinates",
        "Work orders and fix control",
      ],
    },
    {
      title: "Limitations",
      items: [
        "Digital apartment plans are required",
        "Video quality affects recognition accuracy",
        "A pilot is needed to tune to defect types",
      ],
    },
    {
      title: "How the pilot works",
      items: [
        "Before launch, the team records which rooms and finish elements are part of acceptance. For each defect type, they agree on a name, the applicable standard and how it will be checked. This reduces disagreement between the foreman, quality control and subcontractor: everyone sees the same wording and location on the plan. If a requirement cannot be checked from video, it stays on the regular checklist instead of being assigned to the model.",
        "The foreman follows a checklist and films the finish with a phone. A set route helps cover each room and connect footage to its location. Blur, an obstructed view or poor lighting can hide a defect; those cases need a new recording or a manual check. During the pilot, the team reviews disputed footage and adjusts filming instructions, so poor video does not become a confident automated decision.",
        "A defect record contains a photo, room, coordinate on the digital plan and a comment with the acceptance criterion. These details go into the protocol and help the subcontractor find the right place without walking the whole apartment again. The wording should describe the visible mismatch and the check required. The model helps prepare the record, while a specialist remains responsible for a disputed acceptance decision.",
        "After acceptance, the subcontractor receives a work order with a photo and a due date. The worker fixes the area and films it again using the agreed instructions. The system matches the new material to the open record; a specialist confirms cases where the footage is inconclusive. This keeps a history of what was found, who received it, when it was fixed and why the defect was closed.",
        "The report groups information by building, property and contractor: recurring defect types, open work orders and repeat checks. A quality lead uses the summary to review the process, not to rank teams without context. Defect frequency should be read alongside acceptance volume and the criteria in use; otherwise a comparison between buildings or work stages can mislead.",
        "The pilot runs for four weeks on one entrance or building. The team compares acceptance time, recognition accuracy and repeat visits with the existing process. They set the comparison conditions and defect types before launch. If the footage or plans are unsuitable, the pilot shows this before rollout: data requirements can be clarified first. Results from one property do not automatically apply to other buildings or subcontractors.",
        "The workflow needs digital apartment plans and agreed finish criteria. Accuracy depends on what the camera captures, and the defect list is tuned to the property. One-off acceptance of individual apartments usually does not provide enough recurring work for this process. If plans are missing or acceptance rules change from apartment to apartment, standardise the source data first.",
      ],
    },
  ],
  technologies: [
    {
      title: "Computer vision",
      text: "Recognising finish defects in mobile phone video.",
    },
    {
      title: "Plan pinning",
      text: "Defect coordinates on the apartment plan for precise localisation.",
    },
    {
      title: "Document flow",
      text: "Auto-generation of protocols, work orders and acts.",
    },
  ],
  businessCategories: [
    {
      title: "Developers",
      text: "Controlling finish quality from subcontractors at scale.",
    },
    {
      title: "Contractors",
      text: "Fast defect fixes via work orders.",
    },
    {
      title: "Quality control",
      text: "Automated acceptance and quality reporting.",
    },
  ],
  deliverables: [
    {
      title: "Mobile app",
      text: "Checklist walk-through and defect capture by the foreman.",
    },
    {
      title: "Acceptance protocol",
      text: "Photos, coordinates, standards ,  generated automatically.",
    },
    {
      title: "Work orders",
      text: "For the subcontractor with fix deadlines.",
    },
    {
      title: "Quality report",
      text: "Defect summary by property and contractor.",
    },
  ],
  niches: ["audiences.businessOwners", "audiences.manufacturers"],
};
