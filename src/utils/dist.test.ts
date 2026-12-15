import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { distUrl } from './dist.ts'

describe('distUrl', () => {
  const BASE = 'https://github.com/DNSControl/dnscontrol/releases/download'

  for (const [group, cases] of Object.entries({
    linux: [
      ['x64', 'linux', 'x64', '4.12.0', `${BASE}/v4.12.0/dnscontrol_4.12.0_linux_amd64.tar.gz`],
      ['arm64', 'linux', 'arm64', '4.12.0', `${BASE}/v4.12.0/dnscontrol_4.12.0_linux_arm64.tar.gz`],
    ],
    darwin: [
      ['x64', 'darwin', 'x64', '4.12.0', `${BASE}/v4.12.0/dnscontrol_4.12.0_darwin_all.tar.gz`],
      ['arm64', 'darwin', 'arm64', '4.12.0', `${BASE}/v4.12.0/dnscontrol_4.12.0_darwin_all.tar.gz`],
    ],
    win32: [
      ['x64', 'win32', 'x64', '4.12.0', `${BASE}/v4.12.0/dnscontrol_4.12.0_windows_amd64.zip`],
      ['arm64', 'win32', 'arm64', '4.12.0', `${BASE}/v4.12.0/dnscontrol_4.12.0_windows_arm64.zip`],
    ],
    'v prefix is stripped from the asset name': [
      ['v3.20.0', 'linux', 'x64', 'v3.20.0', `${BASE}/v3.20.0/dnscontrol_3.20.0_linux_amd64.tar.gz`],
    ],
  } satisfies Record<
    string,
    Array<[name: string, platform: NodeJS.Platform, arch: NodeJS.Architecture, version: string, want: string]>
  >)) {
    describe(group, () => {
      for (const [name, platform, arch, version, want] of cases) {
        test(name, () => {
          assert.strictEqual(distUrl(platform, arch, version).toString(), want)
        })
      }
    })
  }

  describe('unsupported combinations throw', () => {
    for (const [name, platform, arch, version] of [
      ['linux ia32', 'linux', 'ia32', '4.12.0'],
      ['darwin ia32', 'darwin', 'ia32', '4.12.0'],
      ['win32 ia32', 'win32', 'ia32', '4.12.0'],
      ['unsupported platform', 'aix', 'x64', '4.12.0'],
    ] satisfies Array<[name: string, platform: NodeJS.Platform, arch: NodeJS.Architecture, version: string]>) {
      test(name, () => {
        assert.throws(() => distUrl(platform, arch, version))
      })
    }
  })
})
