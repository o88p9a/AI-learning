import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  anatomy: {
    who: 'An insurer builds an agent for water damage claims',
    story: 'The model came from a provider and was connected in one afternoon. The rest took four months.',
    names: { tools: 'Claims,\nphotos, pay' },
    steps: [
      ['Instructions and the customer’s contract', 'Put together for each claim: the rules of this contract, and not those of all 40.'],
      ['Four tools', 'Read the claim, look at photos, ask the customer, prepare a payment.'],
      ['Up to €500 alone', 'Above that, an employee confirms. The agent can never change a bank account.'],
      ['A closed room', 'It opens photos and PDFs from strangers. If one of them is harmful, it reaches nothing else.'],
      ['40 photos are too many', 'After each photo, only its description is kept: “ceiling, stain of about one metre”.'],
      ['Stored after each step', 'Customers often answer days later. The agent goes on where it stopped.'],
      ['Always, not usually', 'After each letter, code checks that the claim number is in it.'],
      ['Before it is sent', 'Does the amount in the letter match the amount in the system? In 3 of 100 cases it did not.'],
      ['25 steps, 80 cents', 'After that, a person takes over.'],
      ['Every step is recorded', 'A customer objects after six months. The company can show on which page of the contract the decision rests.'],
    ],
  },
  turn: {
    who: 'One turn of an agent that tidies up a shop’s products',
    story: '8,000 products have no category. The agent has reached number 212, a “bamboo cutlery set”.',
    steps: [
      ['138,000 tokens: fine', 'A colleague has just written “toys can wait”. This is added.'],
      ['The model is asked', 'The service is busy. The code waits one second, then two, and then the reply comes.'],
      ['It wants to change the product', 'The reply contains one request.', 'set_category({ product: 212, category: "Kitchen" })'],
      ['Allowed', 'Categories may be changed without asking. Prices may not.', 'set_category      allow\nset_price         ask\ndelete_product    deny'],
      ['The shop system does it', 'In 300 milliseconds. After 10 seconds, the code would have given up.'],
      ['The reply is shortened', 'The shop returns the whole product with 60 fields. “OK, 212 is now in Kitchen” is enough.'],
      ['A hook looks at it', 'Is “Kitchen” on the list of categories? Yes. Last week it had caught “Kitchenware”, which does not exist.'],
      ['212 is ticked off', 'When the computer restarts at night, the agent begins at 213.'],
    ],
  },
  hookAsk: {
    who: 'A newspaper asks nicely',
    story: 'The prompt says: “Always add a description to each picture.” The agent prepares 200 articles a week.',
    names: {
      prompt: 'Prompt: “always\ndescribe pictures”',
      model: 'Model prepares\nan article',
      yes: 'Adds the text',
    },
    steps: [
      ['183 of 200', 'In 17 articles the description is missing, mostly in long ones. Blind readers write to complain.'],
    ],
  },
  hook: {
    who: 'The newspaper uses a hook',
    story: 'Six lines of code look at each article as soon as it is saved.',
    names: { model: 'Model prepares\nan article', hook: 'After every save:\nany picture without text?' },
    steps: [
      ['200 of 200', '“Picture 3 has no description.” The model reads this, adds it and saves again. The sentence in the prompt has been deleted.'],
    ],
  },
  sessions: {
    who: 'An agent translates a manual of 900 pages',
    story: 'It takes about 40 sessions, and each one starts without any memory.',
    names: {
      list: '62 chapters\nall “open”',
      log: 'Word list\nand notes',
      work: 'Next session\none chapter',
      check: 'Compare with original',
      commit: 'Save and\ntick it off',
    },
    steps: [
      ['The first session translates nothing', 'It lists 62 chapters and writes a word list: “gasket” is always “joint”.'],
      ['Session 23 reads two pages', '“Chapter 31 is next. Note from session 22: the drawings in chapter 30 have English labels.”'],
      ['One chapter, then a check', 'Are all the warnings there, and all the numbers the same? A “not” was missing on one page.'],
      ['Ticked off', 'On Friday a person takes over chapter 40, without having to ask anyone.'],
    ],
  },
  roles: {
    who: 'A sports club gets an app for court bookings',
    story: '“We need something to book tennis courts. Members only, two hours at most.”',
    names: { person: 'The club, in two sentences' },
    steps: [
      ['Two sentences become four pages', 'What happens in the rain? Can a booking be cancelled? How the data is stored is left to the builder.'],
      ['The tester books like a member', 'It books court 1 twice at the same time, and it works. The builder had written “all tested”. After three rounds it no longer works.'],
    ],
  },
  prune: {
    who: 'The insurer changes to a newer model',
    story: 'The harness for water damage claims has eleven extra parts by now.',
    steps: [
      ['“Remind it of the claim number”', 'This part was needed a year ago. Is it still?'],
      ['Out with it, and 150 old claims', 'Only this one part is removed. Everything else stays the same.'],
      ['146 of 150, as before', 'It is deleted. The check of the amount is tested next: without it, the result falls to 139, so it goes back in. After a week, seven of eleven parts are left.'],
    ],
  },
  steps: {
    who: 'A payroll office lets an agent enter 20 changes',
    story: 'Each entry is right 95 times out of 100. That sounds good.',
    steps: [
      ['20 entries in a row', 'All 20 are right in only 36% of the months.', '0.95 ^ 20 = 0.36'],
      ['Where it went wrong', '“3,200” became “32,00”, and nobody noticed until payday.'],
      ['A check after each entry', 'The code compares it with the form. It notices nine mistakes out of ten, and the agent tries once more.'],
      ['Now 86%', 'The remaining 14% are found by a last comparison of all totals before anything is paid.'],
    ],
  },
  price: {
    who: 'Two ways to make a wedding website',
    story: 'The same couple, the same wish: a page with directions and a form for replies.',
    steps: [
      ['One agent, 10 minutes, €2', 'It looks lovely. The form says “Thank you!” and does not save anything.'],
      ['With planner and tester, 2 hours, €30', 'The tester sends a reply as a guest and looks for it. It is not there. Two rounds later, it is.'],
      ['Which one was right?', 'For a first draft, the cheap one. For 120 invited guests, €30 is not much.'],
      ['The part that mattered', 'It was the tester who used the form, and not the higher price as such.'],
    ],
  },
})
