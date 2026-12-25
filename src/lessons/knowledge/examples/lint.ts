export interface Page {
  title: string
  body: string
  owner?: string
  reviewBy?: string
  audience?: string
}

export interface Problem {
  rule: string
  message: string
}

/** Checks a page before it is published, the way a linter checks code. */
export function checkPage(page: Page, today: string): Problem[] {
  const problems: Problem[] = []
  const report = (rule: string, message: string) => problems.push({ rule, message })

  if (!page.owner) report('owner', 'Nobody is responsible for this page.')
  if (!page.audience) report('audience', 'It does not say who may read it.')
  if (!page.reviewBy) report('review', 'It has no review date.')
  else if (page.reviewBy < today) report('review', `The review was due on ${page.reviewBy}.`)

  const pointer = page.body.match(/\b(as mentioned above|see above|see below|click here)\b/i)
  if (pointer)
    report('pointer', `“${pointer[0]}” means nothing once the page is cut into passages.`)

  const vague = page.body.match(/\b(soon|shortly|recently|currently|a few days)\b/i)
  if (vague) report('vague', `“${vague[0]}” needs a date or a number.`)

  for (const paragraph of page.body.split(/\n{2,}/)) {
    if (/^(it|this|that|these|they)\b/i.test(paragraph.trim())) {
      report('subject', `“${paragraph.trim().slice(0, 30)}…” does not name its subject.`)
    }
  }
  return problems
}
