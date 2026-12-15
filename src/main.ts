import { addPath, endGroup, info, setFailed, startGroup } from '@actions/core'
import { dirname } from 'path'
import { inputs, outputs } from './action.ts'
import { latestVersion } from './utils/version.ts'
import { checkInstall, install } from './utils/install.ts'

try {
  const version = inputs.version.toLowerCase() === 'latest' ? await latestVersion() : inputs.version

  startGroup('💾 Install DNSControl')
  const binPath = await install(version)
  addPath(dirname(binPath))
  outputs.dnscontrolBin.value = binPath
  outputs.publish()
  info(`DNSControl installed: ${binPath}`)
  endGroup()

  startGroup('🧪 Installation check')
  await checkInstall()
  endGroup()
} catch (err) {
  setFailed(err instanceof Error ? err.message : String(err))
}
