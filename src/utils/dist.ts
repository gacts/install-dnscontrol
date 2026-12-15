import { stripVersionPrefix } from './version.ts'

/**
 * Builds the download URL for a given platform, architecture, and version.
 *
 * @link https://github.com/DNSControl/dnscontrol/releases
 * @throws {Error} on an unsupported platform/arch combination
 */
export const distUrl = (platform: typeof process.platform, arch: typeof process.arch, version: string): URL => {
  version = stripVersionPrefix(version)

  const BASE_URL = `https://github.com/DNSControl/dnscontrol/releases/download/v${version}/`
  const asset = (name: string): URL => new URL(`${BASE_URL}${name}`)
  const unsupported = (): Error => new Error(`Unsupported platform/arch (${platform}/${arch})`)

  switch (platform) {
    case 'linux':
      switch (arch) {
        case 'x64':
          return asset(`dnscontrol_${version}_linux_amd64.tar.gz`)
        case 'arm64':
          return asset(`dnscontrol_${version}_linux_arm64.tar.gz`)
      }
      throw unsupported()

    case 'darwin':
      switch (arch) {
        case 'x64':
        case 'arm64':
          return asset(`dnscontrol_${version}_darwin_all.tar.gz`)
      }
      throw unsupported()

    case 'win32':
      switch (arch) {
        case 'x64':
          return asset(`dnscontrol_${version}_windows_amd64.zip`)
        case 'arm64':
          return asset(`dnscontrol_${version}_windows_arm64.zip`)
      }
      throw unsupported()
  }

  throw unsupported()
}
