import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { stripVersionPrefix } from './version.ts'

describe('stripVersionPrefix', () => {
  for (const [name, give, want] of [
    ['lowercase v prefix', 'v1.2.3', '1.2.3'],
    ['uppercase V prefix', 'V1.2.3', '1.2.3'],
    ['no prefix', '1.2.3', '1.2.3'],
    ['surrounding whitespace', '  v1.2.3  ', '1.2.3'],
    ['only the leading v is stripped', 'v1.2.3v', '1.2.3v'],
    ['empty string', '', ''],
  ] satisfies Array<[name: string, give: string, want: string]>) {
    test(`${name} (${JSON.stringify(give)})`, () => {
      assert.strictEqual(stripVersionPrefix(give), want)
    })
  }
})
