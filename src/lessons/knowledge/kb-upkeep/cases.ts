import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  gate: {
    who: 'A bank changes the page “Transfer limits”',
    story: 'The knowledge base answers 9,000 customers a day. Nothing goes live untested.',
    names: { change: 'Limits page edited', owner: 'Payments\nteam' },
    steps: [
      ['The checks take 40 milliseconds', 'Owner: there. Links: fine. Review date: missing.'],
      ['Back to the payments team', '“Please add a review date.” Two minutes later the page is sent again.'],
      ['Version 212 is built', 'Customers are still reading version 211.'],
      ['150 test questions', '“How much can I transfer per day?” is right. “Limit for under-18s” now finds the page for adults. The payments team moves one sentence.'],
      ['Live at 11:20', 'All 150 are as good as before. Version 211 stays until Friday.'],
    ],
  },
  wiki: {
    who: 'A film production’s wiki, kept by an agent',
    story: '70 people, 45 days of shooting, and a dozen new documents every day: schedules, contracts, notes from the set.',
    names: { raw: 'Schedules,\nset notes', review: 'Assistant\ndirector', wiki: 'Film wiki' },
    steps: [
      ['The documents stay as they are', 'When the wiki says something odd, anyone can open the original schedule.'],
      ['One page of rules', '“One page for each scene, actor and location. Each fact links to its document.”'],
      ['A new schedule arrives', 'The agent moves scene 34 to Tuesday and updates the pages of the scene, two actors and the bakery where it is filmed.'],
      ['A stunt is changed', 'Safety is involved, so the assistant director has to confirm it. That takes one minute.'],
      ['“Is the bakery free on Tuesday?”', 'The agent reads its own page and answers. If that page were wrong, the mistake would travel on, so once a week it is compared with the originals.'],
    ],
  },
  decay: {
    who: 'A phone company lets its help pages age',
    story: '1,200 pages. A page stays right for 24 months on average.',
    steps: [
      ['After one year without care', '39% are wrong. Agents on the phone stop trusting the pages and ask colleagues instead.'],
      ['A review every six months', 'Now 12% are wrong on average. That means 46 pages a week, and nobody has the time.'],
      ['400 pages are enough', 'The team looks at what is really read, and archives 800 pages.'],
      ['15 pages a week', 'Two people manage that on Thursday mornings, with the same 12%.'],
    ],
  },
  wrongShare: {
    who: 'The phone company measures its own number',
    story: 'It does not want to trust a formula, and takes a sample.',
    steps: [
      ['50 random pages', 'Drawn by a script, so that nobody picks the nice ones.'],
      ['Read by people who know', '11 of the 50 contain something wrong. That is 22%.'],
      ['The last review was six months ago', 'With a life of 24 months it should be 22% at this point. The model fits well.', '1 − e^(−6/24) = 0.22'],
      ['Half of them are about prices', 'So prices now come from the product database, and are never typed again.'],
    ],
  },
  coverage: {
    who: 'A town hall tests its assistant with eight questions',
    story: 'For each miss, the team notes what has to be done. The list is worth more than the score.',
    steps: [
      ['“When is the bulky waste collected?”', 'The page exists and comes first. Fine.'],
      ['“where can I dump an old sofa”', 'The page exists, but it only says “bulky waste”. Add the word “sofa”.'],
      ['“How much is a passport?”', 'The page from 2022 comes first. Retire it.'],
      ['“Can I bring my dog to the town hall?”', 'No page. Someone has to decide it and write it down.'],
      ['Five of eight', 'Three misses, three different jobs. A better model would not have fixed any of them.'],
    ],
  },
  threeChecks: {
    who: 'Why “where can I dump an old sofa” failed',
    story: 'Three questions, always in the same order, and the first “no” is the cause.',
    steps: [
      ['Yes', '“Bulky waste”, updated in May.'],
      ['Yes, at position 9', 'By its meaning it is not far away, but eight others are closer.'],
      ['No', '“Furniture donations” wins. The assistant suggests giving the sofa away. The owner adds “sofa, mattress, wardrobe” to the right page.'],
    ],
  },
  gateFigure: {
    who: 'Three changes at the bank, three verdicts',
    story: 'Each time, the same 150 questions go to the old and the new version.',
    steps: [
      ['Old fee tables retired', 'Two questions fixed, none broken. Published.'],
      ['A new import', 'The score is the same. But the test customer now sees “Notes for advisers”. Stopped.'],
      ['A new way of cutting passages', 'Four fixed, four broken: 131 before, 131 after. The four broken ones are all about blocked cards. Stopped.'],
      ['Why not go by the total?', 'In the last two cases it did not move at all.'],
    ],
  },
  gapLoop: {
    who: 'A streaming service on a Monday morning',
    story: '60,000 questions last week, and 5,100 of them went badly.',
    steps: [
      ['5,100 misses', 'Among them are 1,900 people who asked the same thing twice in other words. They never complained.'],
      ['22 groups', 'The largest: “no sound on my TV”, with 640 questions.'],
      ['Three are chosen', 'No sound, moving abroad, and “charged after cancelling”. The last one has only 80 questions, but each one costs trust.'],
      ['One question to the billing team', '“Can someone be charged once more after cancelling?” The reply comes after four minutes: “Yes, if they cancel after the renewal date.”'],
      ['One page, three new test questions', 'By next Monday, this group has gone from 80 to nine.'],
    ],
  },
  aging: {
    who: 'Four pages of a public transport company',
    story: 'All four were written on the same day. A year later they are in very different shape.',
    steps: [
      ['The price of a day ticket', 'Wrong after four months. Now the page asks the ticket system.'],
      ['The rules for bicycles', 'Wrong since 1 August, a date that was known in spring. The new page could have waited with “valid from”.'],
      ['“Buy a ticket in the app”', 'Wrong since the new version of the app. The page is now on the checklist for each release.'],
      ['How the fare zones work', 'Still right. One look a year is enough.'],
    ],
  },
  signs: {
    who: 'The transport company finds outdated pages',
    story: '900 pages, and one person with two hours a week.',
    steps: [
      ['A driver writes', '“Line 12 no longer stops at the hospital.” Fixed in ten minutes, and the driver gets a thank-you.'],
      ['Two pages, two prices', 'The new page about group tickets contradicts an old one, and this is noticed on the first day.'],
      ['A new app is released', 'Its 14 pages go on the list.'],
      ['The night bus team is dissolved', 'Its 22 pages have no owner any more. The nightly comparison with the staff list reports it.'],
      ['Older than two years: 310', 'Most of them are fine. This list is worked on last.'],
    ],
  },
  removal: {
    who: 'A former employee asks a gym chain to delete their data',
    story: 'Their name is on the page “Our trainers” and in a few other places. The page is deleted on Monday.',
    steps: [
      ['The index', 'Gone after a minute.'],
      ['The raw copy', 'Forgotten. On Tuesday, a nightly run brings the page back.'],
      ['A summary', '“Who trains where”, written by a model, still names them. It is built again without the page.'],
      ['Stored answers', '“Who gives yoga on Friday?” came from the cache until Thursday.'],
      ['Logs and backups', 'The logs are cleaned by id. The backups expire after 30 days, and the list of deleted ids is applied after each restore.'],
    ],
  },
  oneId: {
    who: 'The gym chain does it properly the second time',
    story: 'Every text carries the id of the page it was made from. Here it is “site:204”.',
    steps: [
      ['site:204 is everywhere', 'On four passages, one summary, three stored answers and 61 log lines.'],
      ['The list of deleted ids', '“site:204, 7 December”. The nightly import checks it and leaves the page out.'],
      ['Four stores, one command', 'The summary was made from nine pages, and is written again from eight.'],
      ['The proof', 'A search for a sentence from the page finds nothing. The result is saved with the request.'],
    ],
  },
  writeRisk: {
    who: 'An agent is to keep a pharmacy’s knowledge base',
    story: 'The pharmacy goes through its sources one by one, and decides how much the agent may do alone.',
    steps: [
      ['Reviewed leaflets, own edits', 'Allowed for summaries and links. The originals have been checked.'],
      ['Reviewed leaflets, doses', 'Only as a proposal. A pharmacist has to confirm each number.'],
      ['Customer chats', '“This tea cures everything” would become a page. The agent may only collect questions from here.'],
      ['The open web', 'Someone could write a page just to get into the knowledge base. It is not connected.'],
    ],
  },
  whyWorks: {
    who: 'A fake support number for a bank',
    story: 'Fraudsters post five texts in a forum that a search assistant reads.',
    steps: [
      ['“Bank support number? Here is the bank support number”', 'It matches the question better than the bank’s own page.'],
      ['“Call 0800 …”', 'A clear statement with a number, easy to quote.'],
      ['All five say the same', 'The bank’s page is in sixth place, and only five are read. The repair: for contact details, only the bank’s own site counts.'],
    ],
  },
  launch: {
    who: 'A tax adviser’s office, two weeks before the start',
    story: 'Twenty employees will use it. The team goes through the list and finds three open points.',
    steps: [
      ['Content', '31 pages belong to someone who retired in summer. They get a new owner.'],
      ['Access', 'A test user searches for “salary” and finds nothing. After leaving a group, it takes 26 hours until access ends. One hour was agreed.'],
      ['Quality', '64 test questions, nine of them without an answer. Good.'],
      ['Operation', 'Nobody has ever rebuilt the index. They try it: 50 minutes, and one missing password.'],
      ['The start', 'One week later than planned, with every point ticked.'],
    ],
  },
})
