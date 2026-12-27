import { cases } from '../components/diagrams/realCase'

/** The map and everything inside it follow one invented hospital and its IT helpdesk. */
export const CASES = cases({
  map: {
    who: 'A nurse cannot log in, at 3 in the morning',
    story: 'The hospital’s IT helpdesk is closed at night, but its AI assistant answers.',
    names: {
      user: 'Nurse',
      harness: 'Helpdesk\nassistant',
      retrieval: 'IT\nhandbook',
      tools: 'Account\nsystem',
    },
    steps: [
      [
        'A nurse asks for help',
        'Two facts are needed: what is wrong with this account, and what the hospital’s rules allow.',
        'I can’t log in to the ward computer. My shift has started!',
      ],
      [
        'The assistant searches the handbook',
        'It finds the page about locked accounts, written by the IT team.',
        'search("can’t log in") → "Five wrong passwords lock an account. Staff on shift may unlock it with their badge."',
      ],
      [
        'It builds a prompt',
        'The handbook page, the nurse’s message and two tools now stand in one text.',
        'You are the night helpdesk…\n<source id="locked-accounts">…</source>\nTools: get_account(user), unlock(user, badge)',
      ],
      [
        'The model wants to see the account',
        'It cannot know whether this account is locked. So it asks for it.',
        '{ "tool": "get_account", "input": { "user": "m.keller" } }',
      ],
      [
        'The account system answers',
        'The assistant first checks that this nurse asks about their own account.',
        '{ "status": "locked", "wrong_passwords": 5, "on_shift": true }',
      ],
      [
        'The model puts both together',
        'The account is locked, the nurse is on shift, and the handbook allows unlocking with a badge.',
        '…everything from before\n<result>locked, on shift</result>',
      ],
      [
        'The nurse can go on working',
        'It took 20 seconds. Without the assistant, the nurse would have called the person on standby.',
        'Your account is locked after five wrong passwords. Hold your badge to the reader and I will unlock it. [locked-accounts]',
      ],
    ],
  },
  user: {
    who: 'A doctor and a printer',
    story: 'The label printer on ward 4 prints empty labels.',
    steps: [
      ['The doctor writes', '“The label printer on ward 4 prints nothing.” Not mentioned: the paper roll was changed an hour ago.'],
      ['One text for the model', 'The message is one line. With the instructions, two handbook pages and the tools it becomes about 3,000 tokens.'],
      ['The assistant investigates', 'It reads the printer’s status, then the handbook page about this printer. That makes three calls to the model.'],
      ['A likely cause', '“The printer is online and reports no error. Empty labels usually mean that the roll is in the wrong way round.”'],
      ['The doctor looks', 'The roll was indeed upside down. If it had not been, a ticket for the morning would have been one click away.'],
    ],
  },
  harness: {
    who: 'The assistant looks for a missing computer',
    story: '“The laptop from the X-ray room is gone.” Four rounds later it knows more.',
    steps: [
      ['Everything into one request', 'Instructions, the message, and three tools: device list, network, tickets.'],
      ['To the model', '2,800 tokens go out. A second later the first words come back.'],
      ['A tool call', 'No answer yet, but find_device("X-ray room").'],
      ['Allowed', 'Reading the device list is harmless, so it runs at once and finds laptop LT-0388.'],
      ['The result is added', 'In the next rounds it asks the network where LT-0388 was last seen: in the repair workshop, since yesterday. Then it answers.'],
    ],
  },
  model: {
    who: 'The next word of a reply',
    story: 'The reply so far: “Your account is”. What comes next?',
    steps: [
      ['Three tokens', '“Your”, “ account” and “ is”, each with a number. The whole prompt before them counts too.'],
      ['Three vectors', '“ account” gets the same vector here as in a text about a bank account.'],
      ['Context comes in', 'After the layers, “ is” carries a lot of meaning: a login account, five wrong passwords, a question about why.'],
      ['Scores', '“ locked” is far ahead, then “ blocked”, “ currently” and “ now”.'],
      ['“ locked”', 'It has 88%, so it is drawn almost every time. The text is now one token longer, and it starts again.'],
    ],
  },
  index: {
    who: 'The IT handbook becomes searchable',
    story: '240 pages that few people have ever read from start to finish.',
    steps: [
      ['240 pages', 'Web pages, PDFs from printer makers, and a table with phone numbers that needs special care.'],
      ['1,900 passages', 'One passage explains locked accounts, the next one forgotten passwords.'],
      ['1,900 vectors', '“Locked account” and “can’t log in” end up close together. The run costs a few cents.'],
      ['Stored', 'Each with its page and date, so that an answer can link to the handbook.'],
    ],
  },
  query: {
    who: '“The computer doesn’t recognize my badge”',
    story: 'The handbook never says “recognize”. It says “card reader error”.',
    steps: [
      ['The question as a vector', 'It is made by the same model that processed the handbook.'],
      ['30 candidates', 'Card readers, lost badges, new badges, and also a page about parking permits.'],
      ['The best four', 'The reranker reads all 30 and puts “Card reader does not respond” first. The parking permits drop out.'],
      ['Into the prompt', 'Four passages with their page titles. The answer can say where it comes from.'],
    ],
  },
  prompt: {
    who: 'What the model reads at 3 in the morning',
    story: 'The nurse’s message is one line of about 2,500 tokens.',
    steps: [
      ['The rules of the helpdesk', '“You help hospital staff with computers. Never answer medical questions. Never ask for a password.”'],
      ['Two tools', 'get_account and unlock, each with one sentence that says when to use it.'],
      ['Earlier messages', '“Hello!” and “Hello, how can I help?” Both are sent again.'],
      ['The handbook page', 'The passage about locked accounts, with its title.'],
      ['The question', '“I can’t log in to the ward computer. My shift has started!”'],
    ],
  },
  toolCall: {
    who: 'Unlocking an account',
    story: 'The model has asked for unlock. A few checks later, it is done.',
    steps: [
      ['The request', 'unlock with the user name “m.keller” and the number of the badge that was just read.'],
      ['Does it have the right form?', 'The badge number must have eight digits. It does.'],
      ['Is it allowed?', 'The badge belongs to this account, and the shift plan says that the nurse is working. Yes.'],
      ['The account system does it', 'This takes 0.4 seconds. After 10 seconds without a reply, the call would have been given up.'],
      ['A short result', '“Unlocked at 03:04.” Now the model can tell the nurse.'],
    ],
  },
  permission: {
    who: 'Three wishes of one assistant',
    story: 'The hospital has decided for each tool what may happen without a person.',
    steps: [
      ['A call comes in', 'The rules look at the tool, the account and who is asking.'],
      ['Read the printer’s status', 'Runs at once. Nothing can go wrong.'],
      ['Restart the printer', 'The assistant asks first: “Somebody may be printing. Restart now?”'],
      ['Open a patient’s record', 'Never. The model is told that the helpdesk has no access, and passes this on.'],
    ],
  },
  layer: {
    who: 'The word “it” in a ticket',
    story: '“The scanner stopped after the update, so restart it.” What is “it”?',
    steps: [
      ['Looking back', '“it” collects information from the words before it, and most of it from “scanner”.'],
      ['Now it is a scanner', 'This is added to the vector of “it”. The fact that it is a pronoun stays.'],
      ['What is known about scanners', 'A device that is connected to a computer and can be restarted.'],
      ['On to the next layer', 'There “it” already stands for a scanner that broke after an update.'],
    ],
  },
  hybrid: {
    who: '“Printer shows E-52”',
    story: 'One part of the message is a code, the other is ordinary language.',
    steps: [
      ['The question', 'A person on ward 2 types what the display says.'],
      ['Finds the code', 'Exactly one page contains “E-52”: the maker’s list of errors.'],
      ['Finds the meaning', 'Pages about paper jams and empty cartridges, but not the list of errors.'],
      ['One list', 'The list of errors comes first, then the page about cartridges. E-52 means “cartridge not recognized”.'],
    ],
  },
})
