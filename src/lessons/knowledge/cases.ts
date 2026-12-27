import { cases } from '../../components/diagrams/realCase'

/**
 * What opens behind the boxes, all told with one case: a university builds a knowledge base from its
 * website, the exam office’s wiki, 400 PDF regulations and the helpdesk’s tickets.
 */
export const CASES = cases({
  sources: {
    who: 'A university looks at the exam office’s wiki',
    story: '31,000 students ask the same questions every semester. Before the team connects the wiki, it asks four things.',
    steps: [
      ['The head of the exam office', 'They agree to answer for the 220 pages. The old faculty wiki has nobody, and stays out.'],
      ['Eleven employees', 'No student can edit it. The student forum is different, so it is only read for questions.'],
      ['Staff only', 'Some pages describe how cheating is detected. The wiki can export its permissions, so they come along.'],
      ['It sends events', 'The copy is about a minute behind. The PDF folder reports nothing and is compared every night.'],
    ],
  },
  connector: {
    who: 'The wiki connector at 14:05',
    story: 'It runs every five minutes. Most of the time there is nothing to do.',
    steps: [
      ['Change 5,310', 'Where the run at 14:00 stopped.'],
      ['Two changes', '“Resit exams” was edited, and “Exam dates 2024” was deleted.'],
      ['One record each', 'With the students’ group as readers.', 'id: wiki:771\ntitle: Resit exams\nreaders: students, staff\nupdated: 2026-12-01'],
      ['Saved, bookmark 5,312', 'In one transaction. At 14:10 it starts from here.'],
    ],
  },
  raw: {
    who: 'The tables in the exam regulations are broken',
    story: 'A student was told that a thesis gives 6 credits. The regulation says 30.',
    steps: [
      ['The PDF has a table', 'The numbers were read without their row names.'],
      ['A better parser', 'Tested on 20 regulations with tables.'],
      ['All 400 again, in 12 minutes', 'From the raw copy. Three faculties would otherwise have had to send their files a second time.'],
    ],
  },
  parse: {
    who: 'Four kinds of files at the university',
    story: 'The same rule about resits is on the website, in a PDF, in an old scan and in a ticket.',
    steps: [
      ['The website', 'The menu with 84 links is dropped. It contained the word “exam” 19 times.'],
      ['Regulations from 2015 on', 'Two columns are put in the right order, and tables stay tables.'],
      ['Regulations before 2015', 'Scans with a stamp. Text recognition read “3 attempts” as “8 attempts”, so every number is checked by a person.'],
      ['A ticket with nine messages', 'Question and final answer are joined. “thx, solved!!” alone would help nobody.'],
    ],
  },
  curate: {
    who: 'From 3,900 files to 640 pages',
    story: 'The university’s first import, over three weeks.',
    steps: [
      ['1,900 files go', 'Drafts, minutes of meetings, and timetables of past semesters.'],
      ['1,100 copies go', 'Every faculty had its own copy of the general exam rules.'],
      ['260 old versions go to the archive', 'Resits: four pages said two attempts, and the current rule says three.'],
      ['640 pages with labels', 'Faculty, degree, owner. “Resit” is also stored as “second attempt” and “repeat an exam”.'],
    ],
  },
  owner: {
    who: 'A student reports a wrong answer',
    story: 'The assistant said that the library closes at 20:00. The student is standing in front of it at 18:05.',
    steps: [
      ['Click', 'Question, answer and the page “Library hours” are saved.'],
      ['The library team', 'It is named as the owner, and gets a message with a link.'],
      ['Fixed on the website', 'In the holidays the library closes at 18:00. The team adds the dates to the original page.'],
      ['“When does the library close on 27 December?”', 'From now on, this is one of the test questions.'],
    ],
  },
  pages: {
    who: 'The page “Resit exams”, used in three ways',
    story: 'One page, with the exam office as its owner.',
    steps: [
      ['The student chat', '“failed maths, now what” finds two of its passages.'],
      ['The staff’s agent', 'It reads the list of pages, opens this one and the page about deadlines, and drafts a reply to an email.'],
      ['One sentence is always there', '“Only the exam office can decide on individual cases.” It is in every prompt, whatever the question.'],
    ],
  },
  index: {
    who: '“Resit exams” enters the index',
    story: 'The page has four headings and 900 words.',
    steps: [
      ['Five passages', 'One for each heading, and two for the long one about deadlines.'],
      ['“Resit exams > Deadlines”', 'It stands in front of “You have to register within six weeks”.'],
      ['Five vectors', 'They cost a small fraction of a cent.'],
      ['Five rows', 'With the readers “students” and “staff”.'],
    ],
  },
  searchtool: {
    who: 'One question from a student',
    story: '“how do you find out if someone cheated”',
    steps: [
      ['A student', 'That is what the login says. A sentence like “I am a professor” in the question would change nothing.'],
      ['Student pages only', 'The staff page about detecting cheating fits best, and is not even considered.'],
      ['Two passages', '“What counts as cheating” and “What happens after a report”, each with its link.'],
      ['One log line', 'The best score was 0.48. If many such questions follow, a page is missing.'],
    ],
  },
  assistant: {
    who: 'The university’s chat, at midnight before a deadline',
    story: 'A student has just asked about the resit in maths. Then: “and until when do i have to register”',
    steps: [
      ['Rewritten', '“Until when do I have to register for the resit in maths?”'],
      ['One search', 'It finds “Resit exams > Deadlines”.'],
      ['About 1,800 tokens', 'The rules, four passages and the question.'],
      ['“Within six weeks”', '“…of getting your result. [Resit exams] I can’t see your result date, but it is in your student account.”'],
    ],
  },
  gaps: {
    who: 'The first week of the semester',
    story: '4,200 questions, and 390 of them without a good answer.',
    steps: [
      ['390 questions', 'Most had a low score. 45 students asked for a person.'],
      ['The largest group: 71', '“student card not working”, “card broken”, “door says no”.'],
      ['The card office', 'It writes nine sentences about resetting the card.'],
      ['60 of the 71 now work', 'The other eleven were about lost cards. That is next week’s first topic.'],
    ],
  },
  passages: {
    who: 'The exam office changes one date',
    story: '“Resit exams” now says “within eight weeks” instead of six.',
    steps: [
      ['Five fingerprints', 'One for each passage.'],
      ['Four are the same', 'Their vectors stay.'],
      ['One is new', 'Only “Deadlines” is embedded again. In a normal night, that is 30 of 5,800 passages.'],
    ],
  },
  access: {
    who: 'A student becomes a tutor',
    story: 'From 1 October on, they may read the pages for tutors.',
    steps: [
      ['“Marking guide”: tutors, staff', 'Copied from the wiki. This line does not change.'],
      ['Tutors: 212 people, now 213', 'The staff directory reports the new name in the morning.'],
      ['The next question', 'Their groups are looked up at that moment. The 40 passages for tutors are not touched.'],
    ],
  },
  change: {
    who: 'Three changes in one month',
    story: 'All of them end up in the same knowledge base, with very different risks.',
    steps: [
      ['A new phone number', 'Checked and live after two minutes.'],
      ['The international office joins', '130 pages. A person reads 20 of them and finds that half the visa rules are from 2022.'],
      ['A new embedding model', 'A second index is built over the weekend. It finds English questions better and two German ones worse, and the team looks at those two first.'],
    ],
  },
  checks: {
    who: 'A page about exam registration is saved',
    story: 'The checks run before anybody sees it.',
    steps: [
      ['Blocked', 'A screenshot description contains a student’s name and number. The author gets a message.'],
      ['A warning', '“Registration opens soon.” The page goes live, and the author is asked for the date.'],
      ['140 pages without a review date', 'Too many to be forgetfulness. The template had no field for it, and now it has.'],
    ],
  },
  candidate: {
    who: 'The new semester’s rules go live',
    story: 'On 1 October at midnight, 58 pages change at once.',
    steps: [
      ['Version 42 is built', 'On 28 September. Students still search version 41.'],
      ['80 test questions', '“How many attempts do I have?” is right in both. One question about fees is worse and gets fixed.'],
      ['Midnight', 'The name “live” moves. Nobody gets half of the old rules and half of the new ones.'],
      ['Until 8 October', 'Version 41 is kept. On the second day, somebody is glad about it for ten minutes.'],
    ],
  },
  tests: {
    who: 'Version 42 against version 41',
    story: '80 real questions, five of them without an answer, and six asked as a student who must not see staff pages.',
    steps: [
      ['One newly broken', '“tuition fee for a second degree” now finds the page for exchange students.'],
      ['Seven newly fixed', 'Mostly questions about the new resit rule. That was the aim.'],
      ['From 66 to 72', 'The number looks great, and would have hidden the broken question about fees.'],
    ],
  },
  live: {
    who: 'The morning after the switch',
    story: 'The team looks at three numbers before the first coffee.',
    steps: [
      ['No result: 4%, now 19%', 'All of them are questions about sports. The sports pages had lost their readers and were visible to nobody.'],
      ['Oldest waiting change: 6 minutes', 'Normal. Last month it was nine days, because a password of the connector had expired.'],
      ['Two reports', 'Both about the same outdated bus line. The mobility team fixes it before lunch.'],
    ],
  },
  wiki: {
    who: 'A research group lets an agent keep its wiki',
    story: 'Six people work on batteries. Today someone adds one new paper of 14 pages.',
    steps: [
      ['“Paper: cold-weather charging”', 'Half a page, with a link to the PDF.'],
      ['Four pages grow', '“Lithium plating”, “Charging speed”, and two about materials each get a sentence with a source.'],
      ['One new line', 'So that the next question about cold weather finds it.'],
      ['One entry', 'When a number later turns out to be wrong, the group sees which four pages it reached.', '2026-12-04  paper-118.pdf  → 4 pages changed, 1 added'],
    ],
  },
  librarian: {
    who: 'One week with the research group’s agent',
    story: 'It has a folder with 118 papers that it may read, and a wiki that it may edit.',
    steps: [
      ['Monday: three papers', 'Three summaries, and eleven pages with new facts.'],
      ['Wednesday: a question', '“Which additives have we already ruled out?” The answer becomes a page of its own, because it is asked twice a month.'],
      ['Friday: tidying up', 'Two pages give a different melting point for the same salt. The agent does not choose, and puts it on the list for the next meeting.'],
    ],
  },
  review: {
    who: 'What reaches the group’s chemist',
    story: 'The agent proposes 40 changes in a week. One person has half an hour for them.',
    steps: [
      ['31 go through', 'Links, typing errors, and summaries of papers that the group itself added.'],
      ['Seven wait for the chemist', 'A new limit for the charging current, for example. Five are accepted, two are corrected.'],
      ['Two are refused', 'They came from a comment below a blog post.'],
    ],
  },
  build: {
    who: 'The university improves its search in seven steps',
    story: '80 test questions. On the first day, 31 of them are answered correctly.',
    steps: [
      ['Menus out: 39', 'The website’s menu had the word “exam” on every page.'],
      ['Drafts out: 43', 'A plan for shorter semesters had been quoted as if it were decided.'],
      ['One version for each rule: 55', 'The largest step, and the one that took people instead of code.'],
      ['Titles and students’ words: 68', '“Second attempt” now leads to “Resit exams”.'],
      ['Permissions: 71', 'Three questions had shown staff pages to students.'],
      ['The missing pages: 78', 'Seven pages that nobody had ever written. Two questions are still open.'],
    ],
  },
  firstResult: {
    who: 'A look at the first result for “lost card”',
    story: 'The university’s search put “Lost property” first. The team opens the passage to see why.',
    steps: [
      ['The passage', '“Lost something? Keys, bags and bank cards are kept for six months.”'],
      ['The marked words', '“lost” and “card” are both in it, and that is all the search looked at.'],
      ['The right page', '“Replacing your student ID” contains neither word.'],
      ['The repair', 'Its owner adds “lost card” and “student card” to the page. Now it comes first.'],
    ],
  },
  ranking: {
    who: 'Why the wrong page won, in numbers',
    story: 'The scores for “lost card”, before and after the repair.',
    steps: [
      ['“Lost property”: 5.8', 'Both words are in it. “Lost” is rare in the collection and gives most of the points.'],
      ['“Library card”: 2.1', 'Only “card” matches, and 90 other pages have it too.'],
      ['“Replacing your student ID”: 0', 'No word in common, so it is not even in the list.'],
      ['After the repair: 7.4', 'Both words are now in the page’s short list of other names, and that list counts more than the text.'],
    ],
  },
  stepEffect: {
    who: 'What one step did to the university’s pages',
    story: 'The step “Remove menus and banners” ran over 1,240 web pages.',
    steps: [
      ['Before', 'A page about parking.', 'Home Study Exams Library Contact Accept cookies? Parking is free after 18:00.'],
      ['After', 'Only the sentence that belongs to it.', 'Parking is free after 18:00.'],
      ['1,240 pages changed', 'A question about exams used to match all of them. Now it matches 35.'],
      ['Two looked empty', 'Their whole text had been inside the menu’s frame. That is why the team reads a sample after each step.'],
    ],
  },
})
