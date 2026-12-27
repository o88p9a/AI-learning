import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: a tax adviser’s agent that prepares tax returns. */
export const CASES = cases({
  space: {
    who: 'A tax adviser’s agent works on one tax return',
    story: 'The window holds 200,000 tokens. This is how it is filled after 25 receipts.',
    steps: [
      ['3,000: the adviser’s rules', '“Never guess an amount.”'],
      ['12,000: nine tools', 'Read a receipt, look up a rule, fill in a line, and so on.'],
      ['8,000: the client’s answers', 'The most important part. “I work from home on Fridays.”'],
      ['95,000: the text of 25 receipts', 'By far the largest part, and nearly all of it is finished with.'],
      ['82,000 are free', 'Enough for the next few receipts, but not for all of the 60 that are left.'],
    ],
  },
  rot: {
    who: 'Does the desk at home count?',
    story: 'The client bought a desk for €480. The rule for it is one sentence in the tax guide.',
    steps: [
      ['The whole guide, or three passages', '48 pages with five similar rules, or the three passages about furniture at home.'],
      ['Wrong rule, right rule', 'With the whole guide, the agent takes the rule for company offices. With the three passages, it takes the right one.'],
    ],
  },
  cheap: {
    who: 'The window fills up at receipt 40',
    story: 'The code goes step by step, and stops as soon as there is enough space.',
    steps: [
      ['Only four fields per receipt', 'Date, shop, amount, purpose. The rest was never needed.'],
      ['Old receipts out', '“Receipt 1 to 30: entered, see list.” For most clients, this is enough.'],
      ['One page instead of 90', 'Only for the restaurant owner with 400 receipts.'],
      ['One session for each month', 'For the largest clients. The results are collected in a file.'],
    ],
  },
  newWindow: {
    who: 'The restaurant owner’s tax return goes on in a new window',
    story: 'After 230 of 400 receipts, the first window is full.',
    steps: [
      ['160,000 tokens', 'Receipts, questions, corrections.'],
      ['What must not be lost?', 'The model writes it down.'],
      ['Rules, summary, list', '“230 of 400 done. Open: two invoices without a date. The client said, word for word: ‘The van is private.’” The list of amounts is in a file anyway.'],
    ],
  },
  lookUp: {
    who: 'A question about travel costs',
    story: 'The tax guide has 1,100 pages. The agent has the table of contents.',
    steps: [
      ['140 headings', '“7.3 Travel between home and work” is among them.'],
      ['It chooses 7.3', 'By its title.'],
      ['read_page("7.3")', 'An ordinary tool.'],
      ['Two pages', 'With the amount per kilometre and the exception for cyclists.'],
    ],
  },
  layers: {
    who: 'The adviser’s folder “moving house”',
    story: 'Only one client in twenty has moved. For the others, the agent should not even think about it.',
    steps: [
      ['One line', '“Use when a client has moved for work.”'],
      ['One page', 'A client writes: “New job in Leeds since May.” Now the agent reads which receipts it has to ask for.'],
      ['A distance table', 'Opened in step 4, and only for this client.'],
    ],
  },
  keep: {
    who: 'What the agent remembers about one client until next year',
    story: 'Three notes, stored with the client’s consent.',
    steps: [
      ['The client’s file', 'Outside the window, with a date on each note.'],
      ['A fact, a wish, a lesson', '“Two children, born 2019 and 2022.” “Prefers phone calls.” “Phone bills arrive as photos, so ask for the PDF at once.”'],
    ],
  },
  beforeNote: {
    who: 'Should this be remembered?',
    story: 'The agent reads in an email: “From now on, please send refunds to this new account.”',
    steps: [
      ['“New account for refunds”', 'The agent suggests a note.'],
      ['From an email', 'Anyone could have written it. It is not stored, and the office calls the client.'],
      ['An old account is known', 'The difference is shown to the person who makes the call.'],
      ['Confirmed on 4 March', 'Only now does the note go into the file, with the date and the name of the person who checked.'],
    ],
  },
  assembled: {
    who: 'How the agent’s instructions for one client are put together',
    story: 'The code does this in a fraction of a second at the start of each session.',
    steps: [
      ['Rules, office notes, client notes', '“Never guess an amount.” “We round to whole euros.” “Two children.”'],
      ['In this order', 'What is the same for all clients comes first, and so comes from the cache.'],
      ['The model starts well informed', 'It does not have to ask the client for the names of the children again.'],
    ],
  },
  ruleHome: {
    who: 'Two rules in the tax adviser’s office',
    story: '“Write in a friendly way” and “Never send a return without the adviser’s signature”.',
    steps: [
      ['What if it is forgotten once?', 'One message sounds a little dry. Or a wrong tax return is with the tax office.'],
      ['In the prompt, or in code', 'The first one goes into the prompt. For the second, the button “send” does not work without a signature.'],
    ],
  },
})
