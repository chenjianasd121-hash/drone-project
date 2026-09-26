import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(scriptDirectory, '..', '..')
const localPython =
  process.platform === 'win32'
    ? path.join(projectRoot, '.tools', 'asset-optimizer', 'Scripts', 'python.exe')
    : path.join(projectRoot, '.tools', 'asset-optimizer', 'bin', 'python')
const python = fs.existsSync(localPython) ? localPython : process.platform === 'win32' ? 'python' : 'python3'
const optimizer = path.join(scriptDirectory, 'optimize-static-assets.py')
const result = spawnSync(python, [optimizer], { cwd: path.resolve(scriptDirectory, '..'), stdio: 'inherit' })

if (result.error) throw result.error
process.exit(result.status ?? 1)
