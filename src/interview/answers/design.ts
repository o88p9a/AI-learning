import type { Answer } from '../types'

export const DESIGN = {
  'design-support': {
    points: {
      clarify: 'You ask first: how many questions, which documents, how fast, and what a wrong answer costs.',
      flow: 'Then the main path: search the documentation, answer from the passages with citations, and stream it.',
      handover: 'It can decline, and hand over to a person with the conversation.',
      measure: 'You test with real questions before launch, and track solved cases and cost after it.',
    },
    answer: [
      'First I’d ask a few questions. How many conversations a day, in which languages? How large is the documentation, and how often does it change? Does the assistant only answer questions, or also look at a customer’s account? And what happens if it’s wrong? Let’s say 5,000 questions a day, a few hundred pages, and questions only.',
      'The main path is simple. The question comes in, and with a follow-up I first rewrite it so that it makes sense alone. I search the documentation with keywords and vectors, take the best few passages, and give them to a small, fast model with clear rules: answer only from these, cite them, and say if the answer isn’t there. The answer is streamed. If the documentation is small enough, I’d compare that with putting all of it in the prompt with caching, because that removes the search.',
      'Around it, I need an index that updates when the documentation is published, a limit per user against abuse, and a second provider if the first is down. The handover matters most to customers. If the assistant isn’t sure, or the customer asks for a person, the conversation goes to support with everything said so far.',
      'Before launch I test with about a hundred real tickets, including some it shouldn’t answer. I’d start with a small share of traffic. Then I watch how many cases are solved without coming back, how many are handed over, the cost per solved case, and which questions had no answer. That last list goes to the people who write the documentation.',
    ],
    followUps: [
      {
        ask: 'Now it should also answer “where is my order?”. What changes?',
        answer: 'That is live data, so it needs a tool, not search. The server passes the customer’s id from the login, the tool returns only their orders, and I add tests that try to reach someone else’s.',
      },
      {
        ask: 'How would you cut the cost by half?',
        answer: 'Measure first. Usually fewer and shorter passages, prompt caching for the fixed part, shorter answers, and stored answers for the most common questions, as long as those do not depend on the user.',
      },
    ],
    mistakes: [
      'Drawing the architecture before asking about volume, content and risk.',
      'Forgetting the handover to a person.',
    ],
    learn: 'design/support-chat',
  },
  'design-invoices': {
    points: {
      workflow: 'It is a fixed workflow in the background, not an agent and not a chat.',
      extract: 'A model extracts fields into a schema, and code checks them: sums, supplier, duplicates.',
      review: 'Uncertain or expensive cases go to a person, and their corrections become tests.',
      safe: 'Each step can be repeated without paying twice.',
    },
    answer: [
      'I’d ask about the volume, the formats, which fields are needed, how fast it has to be, and what an error costs. A wrong amount that gets paid is expensive. A delay of an hour is not. So accuracy comes before speed, and the whole thing can run in the background through a queue.',
      'The steps are always the same, so this is a workflow. Store the original file. If it’s a structured e-invoice, parse it with code, with no model at all. Otherwise a model that can read images extracts the fields into a schema, including “not found”. Then code checks. Do the lines add up to the total? Does the tax fit? Is the supplier known, and does the bank account match the one on file? Have we seen this invoice number from this supplier before?',
      'If everything fits, the entry goes to accounting. If a check fails, I can try a larger model once, and then it goes to a person, who sees the invoice next to the extracted fields. High amounts and changed bank details always go to a person, because that’s how fraud works.',
      'Every step has to be safe to repeat, since queues deliver twice and services fail. So each invoice has a key, and the entry is created only once. Failed items land in a separate queue that somebody watches. For quality, I’d label a few hundred invoices from many suppliers, and measure accuracy per field, plus how many run through without a person. I’d also review a sample of the accepted ones, because the checks can’t see everything.',
    ],
    followUps: [
      {
        ask: 'Accuracy per field is 98 percent. Is that good?',
        answer: 'With ten fields, and errors spread evenly, only about 82 percent of invoices are fully right. So I look at whole invoices, and at which fields matter. An error in the amount is worse than one in the address.',
      },
      {
        ask: 'A supplier writes “pay to this new account” on the invoice. What happens?',
        answer: 'Bank details never come from the invoice alone. The code compares them with the stored ones, a difference stops the payment, and a person confirms it with the supplier through a known contact.',
      },
    ],
    mistakes: [
      'Letting the model do the arithmetic, or trusting its own confidence score.',
      'Forgetting duplicates and repeated messages, so that something is paid twice.',
    ],
    learn: 'design/invoice-pipeline',
  },
  'design-knowledge': {
    points: {
      questions: 'You start from real questions and readers, not from connecting every source.',
      content: 'Content is chosen, cleaned and dated, with an owner and one current version per topic.',
      sync: 'Changes, deletions and permissions follow from the sources.',
      upkeep: 'Tests with questions run before each release, and failed questions show what is missing.',
    },
    answer: [
      'I’d start with who asks and what they ask. I’d collect about 30 real questions from one group, say new developers, and find out where the answers are today. That tells me which sources matter, and it’s my first test set. Connecting everything at once would bring in years of outdated pages.',
      'Then I look at the form of the knowledge. Explanations belong in search. Live numbers belong behind a tool. Rules that always apply go directly into the instructions. If the chosen content is small, the assistant can read an index page and open what it needs, without any vector search.',
      'For the sources I pick, a connector copies pages into one common format and keeps following edits, deletions and permissions. Before a page gets in, it’s cleaned, duplicates are removed, and it gets an owner, a date and a topic. If two pages contradict each other, a person decides, because the model can’t know which one is right. For search I’d combine keywords and vectors, with permissions as a filter.',
      'The part that’s often forgotten is upkeep. Each change runs through the test questions before it’s published, much like code. Pages are tied to an event that makes them wrong, such as a product release, with a review date as a fallback. And the questions that failed this week are the to-do list for the writers. I’d call it a success when people stop asking a colleague instead.',
    ],
    followUps: [
      {
        ask: 'Would you let the assistant write pages itself?',
        answer: 'As suggestions, yes: summaries, missing links, contradictions it noticed. The originals stay read-only, every statement links to its source, and a person approves changes that matter.',
      },
      {
        ask: 'Would you build it or buy it?',
        answer: 'Connectors, permission sync and search can be bought, and I would compare products on my own questions. Deciding what is true and who looks after it stays with us either way.',
      },
    ],
    mistakes: [
      'Starting with a vector database and an import of the whole wiki.',
      'Naming no owner, so that the content is outdated within a few months.',
    ],
    learn: 'knowledge-base/what',
  },
  'design-company-search': {
    points: {
      clarify: 'You ask about sources, number of documents and users, and how quickly permissions must update.',
      filter: 'Permissions are stored with each passage and applied inside the search.',
      groups: 'The user’s groups are resolved at question time, from the login.',
      sync: 'Connectors follow edits, deletions and changed rights, and you test with users who must not see things.',
    },
    answer: [
      'I’d ask which systems we search, how many documents and users there are, how permissions work in each system, and how fast a removed permission has to take effect. Let’s say two million documents from four systems and 5,000 employees, with changes visible within minutes.',
      'On the way in, there’s a connector per source. It fetches content and permissions, follows changes through events, and compares the full list regularly to catch deletions. The text is extracted, split and embedded, and each passage is stored with its source, version and the groups that may read it. I keep the result of each stage, so I can split again without downloading everything.',
      'For a question, the server takes the identity from the login and looks up the groups, including groups inside groups. Keyword and vector search both run with that filter inside the search. Someone with very few rights should still get full results, so I test recall for those users specifically. Then a reranker, the best few passages, and an answer with links to the originals. For sensitive sources, I check the right once more at the source just before answering.',
      'Then the side doors. Cached answers are kept per set of permissions. Logs contain document text, so access to them is restricted. If there’s nothing the user may see, the answer is the same as if nothing existed. In CI I run tests with users who must get nothing. For size: two million documents with ten passages each are 20 million vectors, so I’d plan for quantised vectors and a partitioned index, and check that against our delay target.',
    ],
    followUps: [
      {
        ask: 'A salary file was shared with everyone by mistake. Your search now finds it. Is that your problem?',
        answer: 'Technically the permission was wrong before. But search makes such mistakes visible, so I would plan for it: scan for sensitive content before launch, start with chosen sources, and give people a quick way to report and hide a document.',
      },
      {
        ask: 'Where would you save if the project had to be done in a month?',
        answer: 'At the number of sources, not at the permissions. One source with a simple rights model, one department, and existing search technology.',
      },
    ],
    mistakes: [
      'Mentioning permissions only at the end, as a filter on the results.',
      'Assuming that access rights hardly ever change.',
    ],
    learn: 'design/company-search',
  },
  'design-refunds': {
    points: {
      rules: 'Code decides about money: ownership, amount, deadline and earlier refunds.',
      tools: 'Tools are narrow, and the customer’s identity comes from the login.',
      once: 'A refund runs once, even if a call is repeated, and goes only to the original payment method.',
      people: 'Above a limit or in odd cases, a person decides. Everything is logged and tested with attacks.',
    },
    answer: [
      'My starting point is that some customers will try to trick it, and that the model will sometimes be tricked. So the model talks and suggests, and code decides about money. I’d ask about the refund policy, the usual amounts, the volume, and what may be paid without a person.',
      'The agent gets a few narrow tools: look up my orders, check whether an order can be refunded, request a refund, hand over to a person. None of them takes a customer id, because the server adds that from the login. The request tool calls a policy service. It checks that the order belongs to this customer, that it’s within the deadline, what was already refunded, and the limit. The answer is yes, no, or a person has to look at it.',
      'The payment is a separate service. Each refund has a key derived from the order and the items, so a repeated call can’t pay twice. The money goes only to the original payment method. I’d set limits per order, per customer per day, and for the whole system, so that a flaw stays a small loss. There’s also a switch that turns off automatic refunds at once, while the chat keeps working.',
      'For a person who has to decide, I show the facts from the systems, not the agent’s summary of them. I log the conversation, each check and each decision. Testing includes ordinary cases, rule edges such as the last day of the deadline, and attacks, such as a message that claims to be from a manager. I’d launch it with suggestions only, compare them with what the staff decide, and then raise the limit step by step.',
    ],
    followUps: [
      {
        ask: 'The payment service times out. What does the agent tell the customer?',
        answer: 'That the refund was requested and is being confirmed, not that it is done. A background job asks for the status using the same key, and the customer gets a message when it is certain.',
      },
      {
        ask: 'Why use a language model at all, if code makes the decision?',
        answer: 'It understands what the customer wants in their own words, finds the right order, asks for what is missing, and explains the decision. The rules themselves are better off in code.',
      },
    ],
    mistakes: [
      'Writing the refund limit in the system prompt.',
      'Giving the agent a general tool for the database or the payment API.',
    ],
    learn: 'design/refund-agent',
  },
  'design-coding-agent': {
    points: {
      isolate: 'Each run gets its own short-lived sandbox, with limited network and no lasting secrets.',
      loop: 'The agent works in a loop: understand, change, run the tests, repeat, within a budget.',
      review: 'The result is a pull request that a person reviews. The agent cannot merge.',
      scale: 'Runs go through a queue with limits per customer, saved state and traces.',
    },
    answer: [
      'I’d ask how many customers and runs at the same time, how large the repositories are, how long a run may take, and whether customers’ code may leave their region. Two things shape the design. We run code we don’t trust, written by a model or a customer. And a run takes minutes to hours.',
      'A new issue creates a job in a queue, with limits per customer, so one of them can’t use up all the capacity. A worker starts a fresh, isolated virtual machine, clones the repository and installs dependencies, from a cached image if possible. Containers alone are a weak wall between customers, so I’d use small virtual machines. The network allows only what’s needed, such as package registries. The access token for the repository stays outside, in a proxy that adds it to permitted requests, so the agent can’t read or leak it.',
      'Inside runs the agent loop: explore the code, make a plan, change files, run tests and linters, read the errors, and repeat. There’s a limit on time and money. Progress is saved regularly, so a crashed machine can be replaced. At the end the changes go to a new branch as a pull request, with a description of what was tested. The customer’s own CI runs, and a person reviews. The agent has no right to merge.',
      'An issue is untrusted text as well. Anyone who can write one could plant instructions, so I limit who can start a run and keep the sandbox tight. To judge quality, I’d use a set of solved issues with hidden tests, and in production the share of pull requests that get merged, how much people change them, and the cost per merged one. Every run has a trace, because otherwise nobody can explain what went wrong.',
    ],
    followUps: [
      {
        ask: 'How do you keep the start time short?',
        answer: 'Snapshots of prepared environments per repository, updated when the dependencies change, and a small pool of machines that are already running. The first run of a new repository will still be slow.',
      },
      {
        ask: 'The repository has no tests. What does the agent do?',
        answer: 'It can first write a test that shows the problem, then fix it. It can also check that the project builds and starts. The pull request should say plainly that there was little to verify against.',
      },
    ],
    mistakes: [
      'Running generated code on shared machines, or with production credentials nearby.',
      'Spending the whole answer on the prompt, and none of it on isolation, cost and review.',
    ],
    learn: 'design/coding-agents',
  },
  'design-evaluation': {
    points: {
      data: 'A versioned test set from real use, with hard cases, attacks and a held-back part.',
      graders: 'Checks in code first, a calibrated model judge for the rest, and people for a sample.',
      gate: 'A release is compared with the current version, with repeats and clear limits.',
      loop: 'Production traces feed new cases back into the set.',
    },
    answer: [
      'I’d ask what the feature does, what a bad result costs, who can judge quality, and how much time a release may take. The goal is that someone can change a prompt on Monday and know by Tuesday whether it’s better.',
      'It starts with data. I’d build a set of a few hundred cases from real use, labelled by type: common questions, hard ones, ones it should decline, and attacks. Personal data is removed. The set is versioned like code, and I hold part of it back, so that we don’t tune the prompt to the test.',
      'For grading I use layers. Code checks everything that has a clear answer. A model judge handles narrow yes or no questions, such as whether each claim is supported. I calibrate it against labels from people, and repeat that when it changes. People look at a sample each week, and at every case where the judges disagree.',
      'In CI, a small set runs with every change, in a few minutes. Before a release, the full set runs several times on the new and the current version. The report shows the difference per type of case with its uncertainty, plus cost and delay. The gate is simple: no safety case fails, no important type gets clearly worse, and the total is at least as good. If the difference is within the noise, the report says so.',
      'After the gate comes a rollout to a few percent of users, watching complaints and corrections. Traces with bad signals go to a review queue, and confirmed failures become new cases. That loop is what keeps the set useful, because users change how they ask. I’d store every run with the versions of prompt, model, data and judge, so any result can be explained later.',
    ],
    followUps: [
      {
        ask: 'The full run costs 400 dollars. Is that worth it every week?',
        answer: 'Compared with one bad release, probably. I would still reduce it: reuse stored outputs of the current version, use code checks where possible, and repeat only the cases that vary.',
      },
      {
        ask: 'Offline results are better, but users complain more. What do you do?',
        answer: 'Trust the users, and roll back if it is serious. Then I would find out what the set is missing: a new kind of question, long conversations, or a quality nobody grades, such as tone.',
      },
    ],
    mistakes: [
      'Reporting one average score that hides a type of case that got worse.',
      'Never updating the set, until everything passes and it proves nothing.',
    ],
    learn: 'agent-evals/suite',
  },
} satisfies Record<string, Answer>
