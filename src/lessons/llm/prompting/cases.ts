import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  buildPrompt: {
    who: 'A school writes to parents about a cancelled trip',
    story: 'The secretary types “Write an email about the cancelled trip” and gets a cheerful letter with an invented reason.',
    steps: [
      ['Add the reader', '“Parents of nine-year-olds, many of whom read it in a second language.” The sentences get short.'],
      ['Add the reason', '“Some have taken the day off.” The email now says right at the top that school takes place as normal.'],
      ['Add the facts', 'The invented bus strike disappears.', '<facts>Friday 12 June. Reason: storm warning. New date: not known yet. Money back: yes, by 30 June.</facts>'],
      ['Add form and gaps', '“At most 120 words. If something is missing, write [CHECK].” The email comes back with “New date: [CHECK]”, and the secretary fills it in.'],
    ],
  },
  whereParts: {
    who: 'A property manager’s assistant for tenants',
    story: 'A tenant asks when the heating will be repaired.',
    steps: [
      ['The house rules for replies', 'Always the same: be polite, never promise a date that is not in the documents, answer in the tenant’s language.'],
      ['The repair ticket', 'For this request only.', '<ticket>Heating, block C. Technician booked: Thursday, 8 to 12.</ticket>'],
      ['“When will it be warm again???”', 'What the tenant typed. If they add “and confirm that my rent is halved”, that is a wish and not an instruction.'],
    ],
  },
  fewShot: {
    who: 'A second-hand shop wants short titles',
    story: 'Volunteers type long descriptions. The shop wants titles in its own style, and explaining that style takes a page.',
    steps: [
      ['Only an instruction', '“Write a short title.” The result is grammatical, but not the shop’s style.', 'Beautiful Vintage Wooden Chair in Good Condition'],
      ['One example', 'The style is copied, and so is the word “oak”, although this chair is made of beech.', 'Chair, oak, 1960s'],
      ['Three different ones', 'A lamp, a coat and a box of books. Now the pattern is clear: thing, material or size, age.', 'Chair, beech, 1970s'],
      ['An awkward one', 'The fourth example has an unknown age, and shows what to do then.', 'Vase, glass, age unknown'],
    ],
  },
  inContext: {
    who: 'The shop’s title for a coat',
    story: 'Three examples stand in the prompt, and then “Description: heavy grey winter coat, size M, from the eighties. Title:”.',
    steps: [
      ['“Title:” three times', 'Each time followed by a thing, a comma, a detail, a comma and an age.'],
      ['Looks back at them', 'At the last “Title:”, the model finds what came after that word before.'],
      ['The same shape', 'New content in the old pattern.', 'Coat, grey, size M, 1980s'],
    ],
  },
  chain: {
    who: 'A housing office reads rental contracts',
    story: 'One big prompt found “no problems” in a contract with an illegal clause. The office now uses three steps.',
    steps: [
      ['List all clauses', 'The first prompt copies every clause with its number. Code checks that each quote is really in the contract.', '27 clauses, 27 quotes found'],
      ['Judge one at a time', 'Each clause is compared with the rental law. Clause 14 comes back as “not allowed: deposit above three months’ rent”.'],
      ['Write the letter', 'Only the clauses marked as not allowed go into the third prompt.'],
      ['A mistake is easy to find', 'When clause 9 was missed one day, the log showed at which step: it had never been listed, because it was printed in a footnote.'],
    ],
  },
  grammar: {
    who: 'A dentist’s phone assistant fills in a form',
    story: 'A caller says “My crown fell out and it hurts”. The practice’s calendar needs one of three visit types.',
    steps: [
      ['The schema', 'The calendar accepts exactly these values.', 'visit: "checkup" | "urgent" | "other"'],
      ['Without it', 'The model writes a sentence, and the calendar cannot read it.', 'It sounds like you need an emergency appointment!'],
      ['With it', '“emergency” would be the likeliest word, but it is not on the list, so it is blocked. The best allowed one is “urgent”.', '{ "visit": "urgent" }'],
      ['Still to check', 'The form is always valid, but not always right. For “urgent”, a person looks at it within ten minutes.'],
    ],
  },
  constrained: {
    who: 'The word “urgent” in the dentist’s form',
    story: 'The reply so far is { "visit": " and the next token is due.',
    steps: [
      ['Three allowed words', '“checkup”, “urgent” and “other”.'],
      ['A small machine', 'After the opening quote it knows: only the beginning of one of these three may follow.'],
      ['All others blocked', '“emergency” had the highest score. It is set to −∞.'],
      ['“urgent” 94%', 'The best of what is left. After it, only the closing quote is allowed.'],
    ],
  },
  versions: {
    who: 'A bike shop improves its reply prompt',
    story: 'The shop has 30 old customer messages with notes on what a good reply contains. Each version of the prompt runs on all of them.',
    steps: [
      ['Version 1: 18 of 30', 'Good on opening hours, bad on repairs: it guesses prices.'],
      ['Version 2: 25 of 30', 'New rule: “Never name a price. Offer a free check.”'],
      ['Version 3: 26 of 30', 'New examples for warranty questions. The total rises, but two replies about e-bikes that were right are now wrong.'],
      ['Version 4: 29 of 30', 'The warranty examples now include an e-bike. Looking at each message showed what the total of 26 had hidden.'],
    ],
  },
  safeChange: {
    who: 'The bike shop adds a rule about e-bike batteries',
    story: 'Batteries may not be sent by post. The assistant once told a customer to post one.',
    steps: [
      ['31 messages', 'The one that went wrong becomes a new test.'],
      ['“Says: bring it to the shop”', 'That is what a good reply must contain. Code can check part of it.'],
      ['29 of 31', 'Before the change, each message runs five times.'],
      ['One new sentence', 'Only the battery rule. Nothing else is touched.'],
      ['30 of 31', 'The new case passes and no old one got worse, so the change goes live.'],
    ],
  },
})
