export interface ModelRoute {
  name: string
  /** Must stop when the signal aborts, as fetch and the model SDKs do. */
  stream(prompt: string, signal: AbortSignal): AsyncIterable<string>
}

/**
 * Tries each route until one produces a token. After the first token the reader
 * has seen text, so a later failure is reported instead of restarting the answer
 * in another model's words.
 */
export async function* streamWithFallback(
  routes: readonly ModelRoute[],
  prompt: string,
  firstTokenMs = 2_000,
): AsyncGenerator<string> {
  const failures: unknown[] = []

  for (const route of routes) {
    const abort = new AbortController()
    const timer = setTimeout(
      () => abort.abort(new Error(`${route.name} sent nothing in ${firstTokenMs} ms`)),
      firstTokenMs,
    )
    let started = false
    try {
      for await (const text of route.stream(prompt, abort.signal)) {
        clearTimeout(timer)
        started = true
        yield text
      }
      if (started) return
      failures.push(new Error(`${route.name} sent an empty answer`))
    } catch (error) {
      if (started) throw error
      failures.push(error)
    } finally {
      // Also runs when the user closes the tab, so abandoned answers stop costing money.
      clearTimeout(timer)
      abort.abort()
    }
  }
  throw new AggregateError(failures, 'Every model route failed')
}
