import { cases } from '../../components/diagrams/realCase'

/**
 * The steps of both pipelines, all told with one case: a maker of heat pumps gives its 400 service
 * technicians an assistant that answers from the company’s manuals.
 */
export const CASES = cases({
  index: {
    who: 'A heat pump maker prepares its manuals',
    story: '400 technicians repair heat pumps in customers’ cellars. The answers are in 2,300 manuals and service notes, and nobody can search them on a phone.',
    steps: [
      ['2,300 files become text', 'Digital manuals from today, and scans from the nineties. The tables with error codes matter most, so they are kept as tables.'],
      ['61,000 passages', 'Each one carries its manual and chapter, for example “WP-300, chapter 7, Error codes”.'],
      ['61,000 vectors', 'About an hour of work, once. After that only new or changed pages are embedded.'],
      ['One Postgres database', 'Text, vectors and a word index. Each passage also says whether partners may read it or only the company’s own staff.'],
    ],
  },
  query: {
    who: 'A technician in a cellar asks about error E4',
    story: 'The heat pump shows “E4” and the customer is waiting. The technician types on a phone with one hand.',
    steps: [
      ['“e4 again after reset”', 'The chat knows which machine was discussed before, so the question becomes “WP-300: error E4 returns after a reset”.'],
      ['100 passages', 'The word search finds every page with “E4”. The search by meaning finds “fault comes back after restart”.'],
      ['The best 6', 'E4 also exists on the WP-100, where it means something else. The reranker puts those pages last.'],
      ['One prompt', 'The rules, six passages with their ids, and the question: about 2,900 tokens.'],
      ['“Check the flow sensor”', 'With the four steps from the manual and a link to page 88. The answer appears after 1.6 seconds.', 'E4 after a reset usually means a blocked flow sensor. [wp300-88]'],
    ],
  },
  extraction: {
    who: 'The heat pump maker reads one old manual',
    story: 'The WP-100 manual from 1996 exists only as a scan. A table on page 41 lists the error codes.',
    steps: [
      ['A scan', 'The file has 120 pages and not a single character of text.'],
      ['Two columns and a table', 'Text recognition reads the left column before the right one, and finds the table with 3 columns and 14 rows.'],
      ['The page header goes', '“WP-100 Service Manual, March 1996” stood on all 120 pages, and would have matched every search for WP-100.'],
      ['A table again', 'Code and meaning are in the same row.', '| Code | Meaning | Remedy |\n| E4 | Low pressure | Refill to 1.5 bar |'],
    ],
  },
  splitting: {
    who: 'The heat pump maker cuts one manual into passages',
    story: 'The WP-300 manual has 140 pages. A technician’s question usually concerns half a page.',
    steps: [
      ['86 sections', 'One for each heading, such as “7.4 Error E4”.'],
      ['“Installation” is too long', 'It has 11 pages, and is cut into 19 passages between paragraphs.'],
      ['“See figure 12.” is too short', 'It joins the paragraph before it.'],
      ['Title in front', '“Clean it with a soft brush” becomes findable, because the passage now says what “it” is.', 'WP-300 > 7.4 Error E4 > Flow sensor\nClean it with a soft brush.'],
    ],
  },
  embedding: {
    who: 'The passage about the flow sensor gets its vector',
    story: '“If the error returns after a restart, clean the flow sensor.”',
    steps: [
      ['13 tokens', 'Far below the limit of 8,192. A complete manual would have been cut off without a warning.'],
      ['“returns” means “comes back”', 'Next to “error” and “restart”, the word has nothing to do with sending goods back.'],
      ['One vector', '1,024 numbers for the whole passage.'],
      ['Length 1', 'It can now be compared with “e4 again after reset” by multiplying and adding.'],
    ],
  },
  written: {
    who: 'One passage in the heat pump maker’s database',
    story: 'Page 88 of the WP-300 manual is stored in four forms.',
    steps: [
      ['The original words', 'With the title. This is what the model reads, and what the technician sees behind the link.'],
      ['“E4” points to 37 passages', 'This is how an exact code is found, even though “E4” means nothing to the vector.'],
      ['A place among neighbours', 'Next to it are passages on pressure sensors and blocked filters.'],
      ['Page, date, readers', 'Page 88, version of June 2026, for staff and partners.'],
    ],
  },
  question: {
    who: 'Three messages from technicians',
    story: 'The assistant looks at each message before it searches anything.',
    steps: [
      ['Partner company, not staff', 'The login says so. This technician will not see internal service notes, whatever they type.'],
      ['“and on the older one?”', 'Becomes “How do I fix error E4 on the WP-100?”, because that is the older model they talked about.'],
      ['“is part 8812 in stock?”', 'No manual knows that. The question goes to the warehouse system.'],
    ],
  },
  hybrid: {
    who: 'The search for “WP-300: error E4 returns after a reset”',
    story: '61,000 passages, and a technician from a partner company.',
    steps: [
      ['54,000 are allowed', '7,000 internal passages are left out before the search starts.'],
      ['Words: “E4” and “WP-300”', 'Page 88 is in fourth place. The first three only list all the codes.'],
      ['Meaning: “comes back after a restart”', 'Page 88 is second, and a page about restarting the Wi-Fi is first.'],
      ['Page 88 wins', 'It is near the top in both lists. The Wi-Fi page is in only one of them and falls back.', '1/(60+4) + 1/(60+2) = 0.032'],
    ],
  },
  reranking: {
    who: 'Which of 100 passages helps with E4?',
    story: 'Two passages look almost the same: page 88 of the WP-300 manual and page 41 of the WP-100 manual.',
    steps: [
      ['Question plus passage', '100 pairs, sent together.'],
      ['“WP-300” against “WP-100”', 'Reading both together, the model notices that page 41 is about another machine. The vectors were too similar to show that.'],
      ['0.94 and 0.12', 'Page 88 comes first, and page 41 falls below the limit of 0.3.'],
    ],
  },
  promptBuilding: {
    who: 'Six passages for the technician’s prompt',
    story: 'The reranker returned eight. The budget is 2,500 tokens for passages.',
    steps: [
      ['One is there twice', 'The German and the Austrian manual contain the same page. One copy is enough.'],
      ['The last one no longer fits', 'Seven passages would be 2,700 tokens, so the seventh stays out.'],
      ['Each with an id', 'The id will turn up in the answer again.', '<source id="wp300-88">If the error returns…</source>'],
    ],
  },
  afterPrompt: {
    who: 'The answer reaches the cellar',
    story: 'The phone has one bar of signal.',
    steps: [
      ['The first words after 1.6 seconds', '“E4 after a reset usually means” is on the screen while the rest is still being written.'],
      ['wp300-88 exists', 'It was in the prompt, so it becomes a link to page 88. An unknown id would be removed and reported.'],
      ['Saved with six ids', 'Next week a technician reports that the answer missed a step. The log shows that page 89 was found and cut off.'],
    ],
  },
})
