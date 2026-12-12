export const people_operationsEn = {
  navTitle: "People operations",
  title: "Sales conversation analytics",
  tagline: "Classify enquiries and review reply quality to prepare scripts for a sales team.",
  description:
    "In a published LoginAI case, the team analysed amoCRM exports and conversations for an events company in Saint Petersburg. They classified conversation types, topics and objections by segment, and the quality of managers' messages. The project produced 22 sales scripts. This is the verified precedent for the current proposal. It does not establish queue analytics, workforce monitoring, or employment decisions.",
  features: [
    {
      title: "Conversation types",
      text: "For the case, the team prepared ML classifiers to group conversations by type.",
    },
    {
      title: "Topics and objections",
      text: "The team analysed topics and objections by segment to prepare recommendations for the sales department.",
    },
    {
      title: "Message quality",
      text: "A separate classifier assessed managers' messages in the collected sample. That result describes the sample, not employees in general.",
    },
    {
      title: "Scripts for the team",
      text: "The project produced 22 sales scripts and delivered them to the client for the department to try.",
    },
  ],
  deliverables: [
    {
      title: "Conversation classifiers",
      text: "Conversation-type and manager-message-quality classifiers prepared for the documented project.",
    },
    {
      title: "Segment analysis",
      text: "Analysis of conversation topics and objections by segment in the published case.",
    },
    {
      title: "Sales scripts",
      text: "Twenty-two scripts prepared from the project analysis for the sales team to review in practice.",
    },
  ],
  processSteps: [
    {
      title: "Context and sample",
      text: "The case examined the sales department of a company running private and corporate events in Saint Petersburg.",
      processType: "discovery",
    },
    {
      title: "amoCRM data and conversations",
      text: "The project combined amoCRM exports and conversations, then prepared and labelled a sample for analysis.",
      processType: "data-processing",
    },
    {
      title: "Classification and analysis",
      text: "The team prepared classifiers for conversation types and message quality, plus an analysis of topics and objections by segment.",
      processType: "prototyping",
    },
    {
      title: "Materials for the team",
      text: "The client received 22 sales scripts, which the department is trying in its work.",
      processType: "testing",
    },
  ],
  fitItems: [
    {
      title: "CRM exports and conversations are available",
      text: "The documented example analysed amoCRM exports and sales department conversations.",
      positive: true,
    },
    {
      title: "The question is about customer conversations",
      text: "The task concerns enquiry types, topics, objections, or reply quality in a sales department.",
      positive: true,
    },
    {
      title: "The task needs queue analytics or employment ratings",
      text: "The published case does not establish queue analytics, workforce monitoring, individual ratings, hiring, or dismissal.",
      positive: false,
    },
  ],
  sections: [
    {
      title: "What the case documents",
      items: [
        "About 3,700 conversations were included in the analysis sample.",
        "Quality was assessed for about 1,300 conversations.",
        "Topics and objections were analysed by segment.",
        "The project produced 22 sales scripts.",
      ],
    },
    {
      title: "How the project ran",
      items: [
        "The team combined the client's amoCRM data and conversations.",
        "They labelled a sample and prepared classifiers for conversation types and message quality.",
        "They reviewed topics and objections by segment.",
        "They delivered sales scripts to the client for the team to try.",
      ],
    },
    {
      title: "Limits of the documented example",
      items: [
        "The case concerns sales for private and corporate events in Saint Petersburg.",
        "It documents conversation analysis and sales scripts for that project only.",
        "It does not establish workforce monitoring, queue analytics, or employment judgments.",
      ],
    },
  ],
  faqItems: [
    {
      question: "Does this example assess employee productivity?",
      answer:
        "No. The published case classified managers' message quality as part of conversation analysis. It does not establish general productivity assessment, individual rankings, or employment judgments.",
    },
    {
      question: "What data did the case use?",
      answer:
        "The published project used amoCRM exports and conversations. Other sources and access arrangements are outside this example.",
    },
    {
      question: "Does the case prove sales improved?",
      answer:
        "No. The case documents analysis, classifiers, and delivered scripts. It does not report a measured sales increase or another final business effect.",
    },
    {
      question: "Can this approach be applied to other processes?",
      answer:
        "The repository contains evidence for the described sales department only. Other functions, queues, and tasks need a separate precedent and approval.",
    },
  ],
  ctaBanner: {
    title: "Discuss conversation analytics",
    text: "Tell us which sales enquiries and replies you want to review. We will first compare the task with the published example and check whether your data fits.",
    buttonLabel: "Discuss the task",
  },
};
