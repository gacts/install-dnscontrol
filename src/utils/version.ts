/** Strips a leading `v`/`V` prefix and surrounding whitespace from a version string. */
export const stripVersionPrefix = (v: string): string => v.trim().replace(/^[vV]/, '')

/**
 * Fetches the latest release version of DNSControl from GitHub.
 *
 * Uses the "magic" `/releases/latest` link instead of the GitHub API - GitHub redirects it to the tag URL
 * (e.g. `/DNSControl/dnscontrol/releases/tag/vX.Y.Z`). This avoids the API rate limits, needs no auth token
 * and hits github.com directly (so it also works on non-GitHub runners like Forgejo/Codeberg).
 *
 * @link https://github.com/gacts/install-dnscontrol/issues/72
 * @throws {Error} on a non-200 response or an unexpected final URL
 */
export const latestVersion = async (): Promise<string> => {
  const resp = await fetch('https://github.com/DNSControl/dnscontrol/releases/latest', {
    method: 'HEAD',
    redirect: 'follow',
  })

  if (!resp.ok) {
    throw new Error(`Failed to fetch latest version: ${resp.status} ${resp.statusText}`)
  }

  // resp.url is the final URL after all redirects: /DNSControl/dnscontrol/releases/tag/vX.Y.Z
  const tag = resp.url.split('/').pop() ?? ''

  if (!tag || !resp.url.includes('/releases/tag/')) {
    throw new Error(`Unexpected final URL: ${resp.url}`)
  }

  return stripVersionPrefix(tag)
}
