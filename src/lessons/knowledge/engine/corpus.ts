import type { Version } from '../examples/current'

export type Place = 'Help centre' | 'Website' | 'Wiki' | 'Shared drive' | 'Chat'

export interface RawDoc extends Version {
  place: Place
  title: string
  /** As it comes out of the source, menus and all. */
  text: string
  state: 'published' | 'draft' | 'chatter'
  audience: 'everyone' | 'support'
  /** Words people use for this that the page itself does not. */
  alsoCalled?: readonly string[]
}

/** What the made-up file-sharing company has lying around on the day the project starts. */
export const RAW: readonly RawDoc[] = [
  {
    id: 'refunds',
    topic: 'refund-policy',
    place: 'Help centre',
    title: 'Refunds',
    text: 'Return your yearly plan within 30 days of purchase and we refund the full amount. Monthly plans are not refunded.',
    state: 'published',
    audience: 'everyone',
    authority: 1,
    validFrom: '2026-03-01',
    alsoCalled: ['money back', 'reimbursement', 'annual plan'],
  },
  {
    id: 'refunds-old',
    topic: 'refund-policy',
    place: 'Wiki',
    title: 'Refund policy',
    text: 'Refund policy: how many days a customer has to get a refund for a yearly plan. A refund is possible within 14 days of purchase.',
    state: 'published',
    audience: 'everyone',
    authority: 2,
    validFrom: '2023-05-10',
  },
  {
    id: 'refunds-copy',
    topic: 'refund-policy',
    place: 'Shared drive',
    title: 'Copy of Refund policy FINAL v2',
    text: 'Refund policy: how many days a customer has to get a refund for a yearly plan. A refund is possible within 14 days of purchase. Printed for the sales meeting.',
    state: 'published',
    audience: 'everyone',
    authority: 3,
    validFrom: '2023-06-02',
  },
  {
    id: 'refund-exceptions',
    topic: 'refund-exceptions',
    place: 'Wiki',
    title: 'Refund exceptions',
    text: 'Support may refund a monthly plan once if the customer threatens to leave. Never tell a customer that this refund for a monthly plan exists.',
    state: 'published',
    audience: 'support',
    authority: 1,
    validFrom: '2025-11-20',
  },
  {
    id: 'limits',
    topic: 'upload-limits',
    place: 'Help centre',
    title: 'Maximum upload size',
    text: 'It is 2 GB on the Team plan and 10 GB on the Business plan.',
    state: 'published',
    audience: 'everyone',
    authority: 1,
    validFrom: '2026-01-15',
  },
  {
    id: 'upload-tips',
    topic: 'upload-tips',
    place: 'Help centre',
    title: 'Slow connections',
    text: 'If an upload stops halfway, start the upload again. It continues where it ended.',
    state: 'published',
    audience: 'everyone',
    authority: 1,
    validFrom: '2025-08-01',
  },
  {
    id: 'cancel',
    topic: 'cancel',
    place: 'Help centre',
    title: 'Cancelling',
    text: 'To cancel, open Settings and choose Billing. The workspace stays open until the paid period ends.',
    state: 'published',
    audience: 'everyone',
    authority: 1,
    validFrom: '2025-10-12',
  },
  {
    id: 'pricing',
    topic: 'pricing',
    place: 'Website',
    title: 'Pricing',
    text: '[Menu] Compare plans | Change my plan | Cancel my plan | Sign in [/Menu] Team costs 8 euros and Business costs 14 euros per person. [Menu] We use cookies. Accept all | Cancel [/Menu]',
    state: 'published',
    audience: 'everyone',
    authority: 1,
    validFrom: '2026-06-01',
  },
  {
    id: 'sso',
    topic: 'sso',
    place: 'Help centre',
    title: 'Single sign-on',
    text: 'Single sign-on (SSO) is part of the Business plan. An admin connects the identity provider under Security.',
    state: 'published',
    audience: 'everyone',
    authority: 1,
    validFrom: '2025-09-30',
  },
  {
    id: 'sso-draft',
    topic: 'sso-team',
    place: 'Wiki',
    title: 'Draft: single sign-on for Team',
    text: 'Idea for next year: single sign-on is included in the Team plan. Not decided.',
    state: 'draft',
    audience: 'everyone',
    authority: 2,
    validFrom: '2026-10-05',
  },
  {
    id: 'sso-chat',
    topic: 'sso-chat',
    place: 'Chat',
    title: '#general, Thursday',
    text: 'pretty sure single sign-on is in the Team plan too? or was that the other tool',
    state: 'chatter',
    audience: 'everyone',
    authority: 9,
    validFrom: '2026-02-19',
  },
  {
    id: 'e4017',
    topic: 'e4017',
    place: 'Help centre',
    title: 'Error E4017',
    text: 'E4017 means that the file was larger than your plan allows. Split the file or upgrade.',
    state: 'published',
    audience: 'everyone',
    authority: 1,
    validFrom: '2025-12-01',
  },
]

/** Written after support tickets showed that nobody had ever put the answer on a page. */
export const NEW_PAGE: RawDoc = {
  id: 'region',
  topic: 'data-region',
  place: 'Help centre',
  title: 'Where your data is stored',
  text: 'Your data is stored in Frankfurt or in Oregon. You choose the region when you create a workspace, and it cannot be changed later.',
  state: 'published',
  audience: 'everyone',
  authority: 1,
  validFrom: '2026-12-01',
}

export interface Question {
  id: string
  text: string
  /** The page a customer should get. */
  answer: string
}

export const QUESTIONS: readonly Question[] = [
  { id: 'code', text: 'What does E4017 mean?', answer: 'e4017' },
  { id: 'cancel', text: 'How do I cancel my plan?', answer: 'cancel' },
  { id: 'sso', text: 'Is single sign-on in the Team plan?', answer: 'sso' },
  {
    id: 'days',
    text: 'How many days do I have to get a refund for a yearly plan?',
    answer: 'refunds',
  },
  { id: 'size', text: 'What is the maximum upload size?', answer: 'limits' },
  { id: 'money', text: 'How do I get my money back?', answer: 'refunds' },
  { id: 'monthly', text: 'Can I get a refund for a monthly plan?', answer: 'refunds' },
  { id: 'region', text: 'Where is my data stored?', answer: 'region' },
]
