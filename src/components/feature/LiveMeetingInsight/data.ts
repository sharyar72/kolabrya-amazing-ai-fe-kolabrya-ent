const exampleData = {
  class: "go.GraphLinksModel",
  nodeDataArray: [
    {
      key: "keyDiscussionTopics",
      text: "Key Discussion Topics",
      isGroup: true,
    },
    {
      key: "problemAndChallenges",
      text: "Problem And Challenges",
      isGroup: true,
    },
    {
      key: "proposedActionItem",
      text: "Proposed Action Item",
      isGroup: true,
      color: "0",
    },
    {
      key: "potentialDiscussion",
      text: "Potential Discussion",
      isGroup: true,
      color: "0",
    },
    {
      key: 1,
      text: "Discussion among developers",
      group: "keyDiscussionTopics",
      color: "2",
    },
    {
      key: 2,
      text: "Planning, priorities and resource allocation",
      group: "keyDiscussionTopics",
      color: "0",
    },
    {
      key: 3,
      text: "Need to address questions and tasks",
      group: "keyDiscussionTopics",
      color: "0",
    },
    {
      key: 4,
      text: "Importance of focused efforts",
      group: "keyDiscussionTopics",
      color: "2",
    },
    {
      key: 5,
      text: "Past Time Management challenges",
      group: "problemAndChallenges",
      color: "1",
    },
    {
      key: 6,
      text: "Guarding time and being strategic",
      group: "problemAndChallenges",
      color: "0",
    },
    {
      key: 7,
      text: "Manager protective approach",
      group: "problemAndChallenges",
      color: "2",
    },
    {
      key: 8,
      text: "Clarification about roles and responsibilities",
      group: "proposedActionItem",
      color: "0",
    },
    {
      key: 9,
      text: "Evaluating ability for upcoming meetings and workshop",
      group: "proposedActionItem",
      color: "2",
    },
    {
      key: 10,
      text: "Accommodating schedule",
      group: "proposedActionItem",
      color: "3",
    },
    {
      key: 11,
      text: "Involving the entire team",
      group: "proposedActionItem",
      color: "1",
    },
    {
      key: 12,
      text: "Possibilities of adding more team members",
      group: "potentialDiscussion",
      color: "3",
    },
    {
      key: 13,
      text: "Preference of experienced individual over juniors",
      group: "potentialDiscussion",
      color: "3",
    },
    {
      key: 14,
      text: "Plan to proceed with careful consideration of timeframes and resources",
      group: "potentialDiscussion",
      color: "1",
    },
  ],
};

export type KanbanDataModel = typeof exampleData;
export default exampleData;
