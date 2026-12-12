export const ai_trainingEn = {
  navTitle: "AI training",
  title: "AI training for employees",
  tagline: "Practical skills for everyday work, with clear rules for review and safe use.",
  description:
    "We help teams apply generative AI to everyday work: choose suitable scenarios, understand tool limits, practise with work-related examples, and check the result. The programme is built around employee tasks and the tools available in the organisation. It trains people to use AI; it does not train models, replace professional education, or override internal access rules.",
  features: [
    {
      title: "Scenarios from day-to-day work",
      text: "We review participant tasks such as drafting, searching permitted materials, analysing tables, and organising notes. For each scenario we define the inputs, expected output, and cases where AI must not be used.",
    },
    {
      title: "Exercises with review",
      text: "Participants write a prompt, compare the result with source material, find omissions, and revise the answer. A person checks facts, calculations, citations, and sensitive information.",
    },
    {
      title: "Rules for safe use",
      text: "We agree on permitted tools and data, anonymisation rules, and how to share results. We also cover generated errors, copyright, confidential information, and how to escalate an uncertain answer.",
    },
    {
      title: "Team handover",
      text: "We hand over scenarios and guides so a designated employee can support practice after the sessions and update examples when tools change.",
    },
  ],
  deliverables: [
    {
      title: "Learning scenario map",
      text: "A list of agreed tasks, audiences, inputs, and ways to review the result.",
    },
    {
      title: "Practice materials",
      text: "Exercises, prompt templates, and review checklists tailored to the selected tools.",
    },
    {
      title: "Team recommendations",
      text: "Safe-use guidance and suggestions for further practice based on questions and exercise results.",
    },
  ],
  processSteps: [
    {
      title: "Tasks and constraints",
      text: "We clarify participant roles, recurring tasks, available tools, security requirements, and how the skills will be used.",
      processType: "discovery",
    },
    {
      title: "Programme and examples",
      text: "We build learning modules around agreed tasks and replace sensitive real information with anonymised examples.",
      processType: "requirements",
    },
    {
      title: "Hands-on sessions",
      text: "The instructor demonstrates a technique, then participants complete an exercise and review mistakes together.",
      processType: "prototyping",
    },
    {
      title: "Review and handover",
      text: "We collect questions, assess exercises against agreed criteria, and hand the materials to the people responsible for continued practice.",
      processType: "testing",
    },
  ],
  fitItems: [
    {
      title: "There are recurring work tasks",
      text: "The team can name specific tasks and is ready to check where AI can help without reducing quality or accountability.",
      positive: true,
    },
    {
      title: "The team needs shared rules",
      text: "The organisation wants common practices for checking outputs, permitted tools, and information that must not be sent to external systems.",
      positive: true,
    },
    {
      title: "Certification or guaranteed impact is required",
      text: "This programme does not replace accreditation, mandatory professional training, or performance assessment. Those requirements need to be defined separately.",
      positive: false,
    },
  ],
  sections: [
    {
      title: "What to define before training",
      items: [
        "Which roles and workflows are in scope and who confirms their priority.",
        "Which models, services, and internal materials participants may use.",
        "Which personal, commercial, and other sensitive information must be excluded or anonymised.",
        "Which observable criteria the participants and sponsor will use to assess the exercises.",
      ],
    },
    {
      title: "How the practice works",
      items: [
        "The instructor demonstrates a task and explains why that approach is being used.",
        "Each participant writes a prompt and adds the needed context without unnecessary data.",
        "The team checks the answer against sources, requirements, and the task context, not against how confident it sounds.",
        "The group reviews when to revise the output, ask a specialist, or stop using it.",
      ],
    },
    {
      title: "Limits of the outcome",
      items: [
        "Generative systems can be wrong and cannot verify their own answers.",
        "An authorised specialist reviews decisions with legal, financial, employment, or other material consequences.",
        "The programme and available practice depend on the tools, internal rules, and approved examples.",
      ],
    },
  ],
  faqItems: [
    {
      question: "Does this train models on company data?",
      answer:
        "No. The programme helps employees use existing AI tools, write prompts, and review answers. Model training or fine-tuning is outside this service.",
    },
    {
      question: "Can we use real documents and data?",
      answer:
        "Only when company policies and the selected tool's terms permit it. We agree on allowed data before the sessions; practice uses anonymised or purpose-prepared examples.",
    },
    {
      question: "How are results assessed?",
      answer:
        "Before the start, we choose criteria for the exercises, such as source accuracy, coverage of required points, and data-handling rules. Training alone does not prove financial impact or increased productivity.",
    },
    {
      question: "How do you choose the format and duration?",
      answer:
        "We decide after discussing the tasks, participant roles and number, available tools, and security requirements. Before that discussion, we do not promise a fixed number of sessions or a specific outcome.",
    },
  ],
  ctaBanner: {
    title: "Discuss an employee training programme",
    text: "Tell us about the team's tasks, available tools, and data-handling rules. We will use that context to define the practice and materials.",
    buttonLabel: "Discuss training",
  },
};
