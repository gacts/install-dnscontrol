import { restoreCache, saveCache } from '@actions/cache'
import { info, warning } from '@actions/core'
import { exec } from '@actions/exec'
import { which } from '@actions/io'
import { downloadTool, extractTar, extractZip } from '@actions/tool-cache'
import { rm } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { distUrl } from './dist.ts'

/**
 * Installs the specified version of `dnscontrol` to a temporary directory and caches it for future runs.
 *
 * It returns the path to the installed executable.
 */
export const install = async (version: string): Promise<string> => {
  const dirPath = join(tmpdir(), `dnscontrol-${version}`)
  const binPath = join(dirPath, 'dnscontrol' + (process.platform === 'win32' ? '.exe' : ''))
  const cacheKey = `dnscontrol-cache-${version}-${process.platform}-${process.arch}`

  info(`Version to install: ${version} (target directory: ${dirPath})`)

  // try to restore from cache
  try {
    if (!!(await restoreCache([dirPath], cacheKey))) {
      info(`👌 Restored from cache`)

      return binPath
    }
  } catch (err) {
    warning(err instanceof Error ? err.message : String(err))
  }

  const url = distUrl(process.platform, process.arch, version)
  const tmpDistPath = await downloadTool(url.toString(), join(tmpdir(), `dnscontrol.tmp`))
  const fNameLow = (url.pathname.split('/').pop() ?? '').toLowerCase()

  // unpack the downloaded distribution
  switch (true) {
    case fNameLow.endsWith('tar.gz'):
      await extractTar(tmpDistPath, dirPath)
      break

    case fNameLow.endsWith('zip'):
      await extractZip(tmpDistPath, dirPath)
      break

    default:
      throw new Error(`Unsupported distributive format: ${fNameLow}`)
  }

  // cleanup
  try {
    await rm(tmpDistPath, { recursive: true, force: true })
  } catch {
    // do nothing
  }

  // save to cache
  try {
    await saveCache([dirPath], cacheKey)
  } catch (err) {
    warning(err instanceof Error ? err.message : String(err))
  }

  return binPath
}

/**
 * Checks if the `dnscontrol` executable is available in the system PATH and can be executed.
 *
 * @throws {Error} if the executable is not found or cannot be executed
 */
export const checkInstall = async (): Promise<void> => {
  const bin = 'dnscontrol'
  const location = await which(bin, true)

  if (!location) {
    throw new Error(`Executable '${bin}' not found in $PATH`)
  }

  await exec(bin, ['version'], { silent: true }) // will throw if the command fails
}
