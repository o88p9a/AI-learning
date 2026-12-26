import type { Passage } from '../examples/prompt'

/** The help pages of a made-up file-sharing company. Every RAG lesson searches these. */
export const HANDBOOK: readonly Passage[] = [
  { id: 'refund', title: 'Refunds', text: 'Return an annual plan within 30 days of purchase and we refund the full amount. Monthly plans are not refunded.' },
  { id: 'cancel', title: 'Cancelling', text: 'Cancel a plan in Settings, under Billing. The workspace stays open until the paid period ends.' },
  { id: 'invoice', title: 'Invoices', text: 'Invoices are sent by email on the first day of each month. Past invoices are listed under Billing.' },
  { id: 'e4017', title: 'Error E4017', text: 'E4017 means the upload was larger than your plan allows. Split the file or upgrade.' },
  { id: 'e4071', title: 'Error E4071', text: 'E4071 means your login token has expired. Sign in again to replace it.' },
  { id: 'limits', title: 'Upload limits', text: 'Files can be up to 2 GB on the Team plan and 10 GB on the Business plan.' },
  { id: 'sso', title: 'Single sign-on', text: 'SSO is part of the Business plan. An admin connects the identity provider under Security.' },
  { id: 'password', title: 'Reset a password', text: 'Choose “Forgot password” on the login page. The link we email is valid for one hour.' },
  { id: 'outage', title: 'Outages', text: 'During an outage we post an update every 30 minutes. Credit is added to the next invoice.' },
  { id: 'export', title: 'Exporting data', text: 'An admin can export all files and messages as a ZIP. We delete each export after seven days.' },
]

export interface Question {
  id: string
  text: string
  /** Ids of the passages that answer it. Empty when the handbook has no answer. */
  relevant: readonly string[]
}

export const QUESTIONS: readonly Question[] = [
  { id: 'money', text: 'How do I get my money back?', relevant: ['refund'] },
  { id: 'code', text: 'What does E4017 mean?', relevant: ['e4017'] },
  { id: 'big', text: 'My upload fails because the file is too big', relevant: ['e4017', 'limits'] },
  { id: 'kept', text: 'How long do you keep an export?', relevant: ['export'] },
  { id: 'sign', text: 'I can’t sign in', relevant: ['password', 'e4071'] },
  { id: 'phone', text: 'Which phone number can I call?', relevant: [] },
]

export const passage = (id: string): Passage => {
  const found = HANDBOOK.find((entry) => entry.id === id)
  if (!found) throw new Error(`No handbook passage "${id}"`)
  return found
}
