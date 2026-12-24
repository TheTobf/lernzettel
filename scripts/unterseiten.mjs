/**
 * Baut die eigenständigen Unterseiten in apps/<name>/ und legt sie nach dist/<name>/ – nach dem Bau der Lernzettel-App.
 *
 *   https://<name>.github.io/<repo>/                    Lernzettel-App (src/)
 *   https://<name>.github.io/<repo>/arbeitskalender/    apps/arbeitskalender/
 *   https://<name>.github.io/<repo>/franzoesisch/       apps/franzoesisch/
 *
 * Jede Unterseite hat eine eigene package.json und liest die Umgebungsvariable BASE_PATH (Pfad mit „/“ am Ende).
 * Scheitert eine, scheitert der ganze Bau: GitHub Pages ersetzt immer die komplette Seite, sonst wäre sie danach weg.
 *
 *   node scripts/unterseiten.mjs                 alle bauen
 *   node scripts/unterseiten.mjs franzoesisch    nur eine
 *   OHNE_UNTERSEITEN=1 npm run build             nur die Lernzettel-App (schneller beim Entwickeln)
 */
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..')
const basis = (process.env.BASE_PATH || '/').replace(/\/?$/, '/')
const gewuenscht = process.argv.slice(2)

if (process.env.OHNE_UNTERSEITEN) {
  console.log('Unterseiten übersprungen (OHNE_UNTERSEITEN).')
  process.exit(0)
}

const ordner = join(wurzel, 'apps')
const namen = (existsSync(ordner) ? readdirSync(ordner, { withFileTypes: true }) : [])
  .filter((e) => e.isDirectory() && existsSync(join(ordner, e.name, 'package.json')))
  .map((e) => e.name)
  .filter((name) => gewuenscht.length === 0 || gewuenscht.includes(name))

for (const name of namen) {
  const app = join(ordner, name)
  const npm = (...args) =>
    execFileSync('npm', args, {
      cwd: app,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env: { ...process.env, BASE_PATH: `${basis}${name}/` },
    })

  console.log(`\n── Unterseite ${name} (${basis}${name}/)`)
  if (!existsSync(join(app, 'node_modules'))) npm('ci', '--no-audit', '--no-fund')
  rmSync(join(app, 'dist'), { recursive: true, force: true })
  npm('run', 'build')
  if (!existsSync(join(app, 'dist', 'index.html'))) throw new Error(`apps/${name}: dist/index.html fehlt nach dem Bau`)

  const ziel = join(wurzel, 'dist', name)
  rmSync(ziel, { recursive: true, force: true })
  cpSync(join(app, 'dist'), ziel, { recursive: true })
  console.log(`→ dist/${name}/`)
}
