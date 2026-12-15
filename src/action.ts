import { getInput, setOutput } from '@actions/core'
import { stripVersionPrefix } from './utils/version.ts'

/**
 * Mirrors the INPUTS of the action from `action.yml`.
 *
 * IMMUTABLE object.
 */
export const inputs: Readonly<{
  version: string
}> = Object.freeze({
  version: stripVersionPrefix(getInput('version', { required: true })),
})

// ------------------------------------------------------------------------------------------------

type Output<T extends string | number> = {
  /** Output name as declared in `action.yml` (kebab-case). */
  readonly name: string
  value: T | null
}

/**
 * Mirrors the OUTPUTS of the action from `action.yml` (keep them in sync!).
 *
 * MUTABLE object - values are set during the action run.
 */
export const outputs = {
  dnscontrolBin: { name: 'dnscontrol-bin', value: null } as Output<string>,

  /** Writes every output whose value has been set to the GitHub Actions runner. */
  publish(): void {
    for (const out of Object.values(this)) {
      if (typeof out === 'function') {
        continue
      }

      if (out.value !== null && out.value !== undefined) {
        setOutput(out.name, out.value)
      }
    }
  },
}
