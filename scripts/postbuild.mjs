import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')
const distRoot = path.join(projectRoot, 'dist')

if (!fs.existsSync(distRoot)) {
  process.exit(0)
}

const copyFile = (source, target) => {
  if (!fs.existsSync(source)) return
  fs.copyFileSync(source, target)
}

copyFile(path.join(projectRoot, 'server.mjs'), path.join(distRoot, 'server.mjs'))

const packageJsonPath = path.join(projectRoot, 'package.json')
if (fs.existsSync(packageJsonPath)) {
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))
  const distPackageJson = {
    name: pkg.name,
    version: pkg.version,
    private: true,
    type: pkg.type,
    scripts: {
      start: 'NODE_ENV=production node server.mjs',
    },
    dependencies: pkg.dependencies,
  }

  fs.writeFileSync(
    path.join(distRoot, 'package.json'),
    JSON.stringify(distPackageJson, null, 2),
  )
}

copyFile(path.join(projectRoot, 'package-lock.json'), path.join(distRoot, 'package-lock.json'))
