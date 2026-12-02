import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { createJiti } from 'jiti'

const root = fileURLToPath(new URL('..', import.meta.url))
const require = createRequire(join(root, 'package.json'))
const jiti = createJiti(import.meta.url)
const { resourceEnvironment } = await jiti.import('@lincyaw/kernel/node')
Object.assign(process.env, resourceEnvironment(process.env, 'background'))
const { prepareViewerSeed } = await jiti.import(require.resolve('@lincyaw/web/build'))
const { dependencies } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const packages = Object.fromEntries(Object.keys(dependencies).filter(name => name.startsWith('@lincyaw/addon-')).map(name => [name, dirname(require.resolve(`${name}/package.json`))]))
await prepareViewerSeed(join(root, 'build', 'viewer'), packages)
