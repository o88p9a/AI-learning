import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  record: {
    who: 'A property manager looks after 2,000 flats',
    story: 'Knowledge about one broken lift comes from four places, and each of them looks different.',
    steps: [
      ['The tenant portal', 'A web page. Menu and cookie banner go, and the readers are “everyone”.', 'id: portal:88\ntitle: Report a broken lift\nreaders: everyone'],
      ['A solved ticket', 'The tenant’s name and flat number are removed. The answer stays.', 'id: tickets:5120\ntitle: Lift stuck between floors\nreaders: staff'],
      ['A chat between caretakers', '“reset is behind the grey panel, hold 5 sec”. It becomes a hint for a page that somebody should write.'],
      ['The maintenance contract', 'A scan with two columns. The title must name the building, because “within 4 hours” is only true there.', 'id: drive:9aK\ntitle: Lift contract, Garden Street 5\nreaders: technicians, legal'],
      ['Now they can be compared', 'Four records in the same format. Which one wins is decided by source and date.'],
    ],
  },
  audit: {
    who: 'The property manager checks the caretakers’ chat',
    story: '90,000 messages in five years, and everybody says that “everything is in there”.',
    steps: [
      ['Nobody', 'Caretakers come and go, and no one feels responsible for old messages.'],
      ['No', 'If the chat and the manual disagree, the manual wins.'],
      ['Caretakers and two outside firms', 'So a stranger could write something false.'],
      ['Members of the chat', 'Some messages contain door codes. Tenants must never see them.'],
      ['By events', 'Technically it would be easy. After the first three answers, the chat is left out, and used only to find topics for new pages.'],
    ],
  },
  changes: {
    who: 'One day at the property manager',
    story: 'The copy learns about changes from events, and from a full comparison at two in the morning.',
    steps: [
      ['9:14, a page is edited', 'The new emergency number is searchable at 9:15.'],
      ['11:30, events fail for an hour', 'Nobody notices. Two edits are missing from the copy.'],
      ['15:00, a page is deleted', 'The portal does not send events for deletions. The assistant goes on quoting the page.'],
      ['2:00, the comparison', 'It finds the two edits and the deletion. In the morning, everything is right again.'],
      ['Without the night run', 'The deleted page would have been quoted for months, until a tenant complained.'],
    ],
  },
  compare: {
    who: 'The property manager’s night run',
    story: '14,300 documents in the source, and as many in the copy. It takes 40 seconds.',
    steps: [
      ['14,302 rows', 'Only id and version. No text is transferred.'],
      ['14,301 rows', 'From the copy.'],
      ['Two new, one deleted, five changed', 'Seven documents are fetched and one is removed.'],
      ['The night of 3 November', '6,100 documents seemed to be gone. The drive was being moved. The run stopped and called someone, and nothing was deleted.'],
    ],
  },
  whoCanRead: {
    who: 'Who can read the list of overdue rents?',
    story: 'The page is shared with accounting only. The team wants to be sure, and looks more closely.',
    steps: [
      ['The page', 'Shared with “Accounting”: four people.'],
      ['The folder above it', 'It is shared with “Office”, and passes this on. That makes 23 people.'],
      ['The group “Office”', 'It contains the group “Interns”. That makes 31.'],
      ['Closed again', 'The folder no longer passes its rights on. Not one word of the page has changed, so only a separate sync of permissions notices.'],
    ],
  },
  storeGroups: {
    who: 'A technician leaves the property manager',
    story: 'They could read 22,000 passages, some with door codes. Their last day is a Friday.',
    steps: [
      ['With names on each passage', '22,000 rows would have to be rewritten. It takes until Saturday noon.'],
      ['With groups', 'The passages say “technicians”. One row is deleted from the list of members.'],
      ['Friday, 17:01', 'They ask one last question and get only public pages.'],
      ['A building is sold', '1,900 passages in its folder get new readers. This one takes time with either method, so it goes to the front of the queue.'],
    ],
  },
  twoChecks: {
    who: 'A question about a tenant’s arrears',
    story: 'Asked by someone in accounting, four minutes after their role was changed.',
    steps: [
      ['Employee 311', 'From the login.'],
      ['Office, accounting', 'The change of role has not arrived yet.'],
      ['Three passages', 'One of them is from the list of overdue rents.'],
      ['The drive says no', 'It is asked about these three passages only, and already knows the new role. The list is dropped, and two public pages are left.'],
    ],
  },
  tooMany: {
    who: 'The first import from the property manager’s ticket system',
    story: '48,000 tickets, and the system allows 100 requests a minute.',
    steps: [
      ['After 100 requests', 'The system answers with 429 and “try again in 38 seconds”.'],
      ['38 seconds, and a little more', 'Four workers wait 38, 41, 39 and 44 seconds, so they do not all return at once.'],
      ['Ticket 10,001', 'They go on where they stopped. The import ends at half past two in the morning.'],
    ],
  },
  crash: {
    who: 'The power goes out at the property manager',
    story: 'The connector has just fetched 100 tickets.',
    steps: [
      ['Bookmark first', 'It says 10,100, and tickets 10,001 to 10,100 were never saved. Nobody would ever know.'],
      ['Tickets first', 'The bookmark still says 10,000. After the restart, the same 100 are written again, with the same ids. No harm done.'],
      ['Together', 'Either all of it is there, or none of it. The database takes care of that.'],
    ],
  },
  messages: {
    who: 'The tenant portal’s connector at 9:15',
    story: 'One minute ago, somebody at the property manager updated the emergency number and deleted an old notice.',
    names: { connector: 'Portal reader', source: 'Tenant portal', store: 'Raw copy' },
    arrows: { 2: 'changes since 7204', 3: '1 edit, 1 deletion', 4: 'page 12', 6: 'page + 7206' },
    steps: [
      ['Read the bookmark', 'The last run stopped at change 7,204.', 'cursor("portal")  →  7204'],
      ['What is new?', 'The account can only read. Even a mistake in the connector could not damage the portal.', 'GET /api/changes?after=7204'],
      ['One edit, one deletion', '“Emergency numbers” was edited, and “Heating works in May” is gone.', '[{"id": 12, "type": "edited"},\n {"id": 67, "type": "deleted"}]\nnext: 7206'],
      ['Fetch page 12', 'With its readers: everyone.', 'GET /api/pages/12?with=readers'],
      ['Into the common format', 'The menu goes, and the phone number stays.', 'id: portal:12\ntitle: Emergency numbers\nreaders: everyone'],
      ['Saved together', 'Page 12 is new, page 67 is out, and the bookmark is at 7,206. All of it took two seconds.', 'UPSERT portal:12;  DELETE portal:67;\nUPDATE cursors SET value = 7206;'],
    ],
  },
  stages: {
    who: 'Five changes at the property manager',
    story: '14,300 documents, 96,000 passages. How much has to be done again depends on where the change begins.',
    names: { sources: 'Portal, files' },
    steps: [
      ['The emergency number changes', 'One page, one passage, two seconds.'],
      ['Scanned contracts are read better', '1,800 contracts from the raw copy. 700 of them have new text, and only these go on.'],
      ['Passages get smaller', '96,000 become 150,000, and all of them are embedded again. The search stays online in the meantime.'],
      ['A new embedding model', 'Again all 150,000, in a second index beside the first. The switch happens on Sunday night.'],
      ['A technician leaves', 'No text has changed. Their access ends through the other path, within a minute.'],
    ],
  },
})
