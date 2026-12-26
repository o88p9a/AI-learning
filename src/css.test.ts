import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

/**
 * All stylesheets apply to every page. If two of them define the same class, a page changes when
 * someone edits a style that belongs to another one. Give the class of one page its own prefix.
 */
it('defines each class in one stylesheet only', () => {
  const owners = new Map<string, Set<string>>()
  for (const file of globSync('src/**/*.css')) {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const [, selectors = ''] of css.matchAll(/([^{}]+)\{/g)) {
      for (const selector of selectors.split(',')) {
        const name = /^\.([\w-]+)$/.exec(selector.trim())?.[1]
        if (name) owners.set(name, (owners.get(name) ?? new Set()).add(file))
      }
    }
  }
  const shared = [...owners].filter(([, files]) => files.size > 1)
  expect(shared.map(([name, files]) => `.${name}: ${[...files].join(', ')}`)).toEqual([])
})
