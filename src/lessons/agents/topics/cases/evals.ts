import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: a grocery delivery service tests its customer agent. */
export const CASES = cases({
  goodTask: {
    who: 'A grocery delivery service writes a test',
    story: '“The milk was sour.” The customer should get the €1.49 back, and nothing else.',
    steps: [
      ['Two colleagues say the same', 'In the first version, one expected a new milk and the other a refund. So the goal was made clearer.'],
      ['It can be solved', 'A developer does it by hand with the same tools, and passes.'],
      ['“Sorry to hear that” fails', 'An agent that is only friendly must not pass.'],
    ],
  },
  worlds: {
    who: 'Three runs with the sour milk',
    story: 'All of them run at the same time, without knowing about each other.',
    steps: [
      ['One order, one customer', 'Eleven items, €38.20, one of them milk.'],
      ['Three copies', 'In each of them, the milk has not been refunded yet. The payment service is a stand-in that only writes down what is asked of it.'],
      ['Three agents', 'If they shared one world, the second would find: “already refunded”.'],
    ],
  },
  threeTrials: {
    who: 'The same milk, three different endings',
    story: 'Nothing was changed between the runs.',
    steps: [
      ['“The milk was sour.”', 'Always the same message.'],
      ['4 steps, 7 steps, 25 steps', 'The second looked at old orders as well. The third searched for “sour” in the product list, over and over.'],
      ['Pass, pass, fail', 'And they cost 2, 4 and 21 cents. The third was stopped by the limit.'],
    ],
  },
  kinds: {
    who: 'Who checks the reply about the milk?',
    story: 'There are three questions, and a different judge for each.',
    steps: [
      ['The conversation and the refund', 'Both are stored after each run.'],
      ['€1.49? Friendly? What is friendly?', 'Code compares the amount. A model judges the tone. Once a month, the head of customer service decides whether the model’s idea of friendly is right.'],
    ],
  },
  luck: {
    who: 'Is the new prompt better?',
    story: 'The team is happy: 74 instead of 70. The head of customer service asks whether that means anything.',
    steps: [
      ['70 and 74 out of 100', 'Four more passes.'],
      ['The old prompt once more: 73', 'With nothing changed at all. So four points can be chance.'],
      ['1,000 runs, and reading', '71.2 and 71.5: no difference. But reading shows that the new prompt fails on every question about allergies.'],
    ],
  },
  trustJudge: {
    who: 'Can a model judge what is friendly?',
    story: 'The delivery service would like to check 5,000 replies a week.',
    steps: [
      ['The expert marks 50', '38 friendly, 12 not.'],
      ['So does the judge', 'Without seeing the expert’s marks.'],
      ['41 of 50 agree', 'The judge likes long replies. Five long and cold ones had passed.'],
      ['One new sentence', '“The length does not matter.” In the next round, 47 agree, and that is enough.'],
    ],
  },
  complaint: {
    who: 'A complaint becomes test number 63',
    story: '“I ordered for my mother, and the refund went to her neighbour!”',
    steps: [
      ['Thumbs down on Tuesday', 'Someone reads the conversation from start to end.'],
      ['Names and streets go', '“My mother” stays, because this is what made it hard.'],
      ['Two customers, one address', 'Rebuilt in the test database.'],
      ['“The refund goes to whoever paid”', 'This is how it should have been, and how it will be checked from now on.'],
    ],
  },
  growsUp: {
    who: 'Test number 63 over four months',
    story: 'An order for someone else, with the refund to the right person.',
    steps: [
      ['March: 0 of 10', 'The agent does not know who paid.'],
      ['April: 6 of 10', 'The order now shows the payer. Sometimes the agent does not look.'],
      ['June: 10 of 10, three weeks in a row', 'It moves to the set that must not break.'],
    ],
  },
  pipeline: {
    who: 'Someone shortens the prompt by one line',
    story: 'It is a Friday afternoon, and the line looked superfluous.',
    steps: [
      ['One line less', '“Always check who paid.”'],
      ['63 tasks, five times each', 'It takes six minutes and costs €4.'],
      ['Stop', 'Test number 63 falls from 5 of 5 to 1 of 5. The line comes back, and nobody has to work at the weekend.'],
    ],
  },
  changes: {
    who: 'What the delivery service changed, in this order',
    story: 'The aim: fewer wrong refunds. At the start, 81% of the tasks pass.',
    steps: [
      ['The tool shows who paid: 88%', 'One more field in a result. It took an hour.'],
      ['One sentence in the prompt: 90%', '“If the payer is somebody else, say to whom the money goes.”'],
      ['A check of the amount: 95%', 'No refund may be higher than the price of the item.'],
      ['A larger model: 95.5%', 'It would cost three times as much. The team does not take it.'],
    ],
  },
  release: {
    who: 'The new version goes to the customers',
    story: 'The agent has 40,000 conversations a week. The team does not switch on Monday morning for all of them.',
    steps: [
      ['It only thinks along', 'For three days, it answers without anyone seeing it. In 2% of cases, it would have refunded more than before.'],
      ['2,000 conversations', 'After a repair, 5% of the customers get it. Complaints stay the same.'],
      ['All of them', 'A week later. Version 14 stays ready for another two weeks.'],
    ],
  },
})
