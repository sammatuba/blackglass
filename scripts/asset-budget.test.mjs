import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'vitest'
import { fileURLToPath } from 'node:url'

const run = dir => spawnSync(process.execPath, [
  fileURLToPath(new URL('./asset-budget.mjs', import.meta.url)), '--dist', dir,
], { encoding: 'utf8' })

test('the release rejects hashed duplicate videos and unused scenario data', t => {
  const dir = mkdtempSync(join(tmpdir(), 'blackglass-budget-'))
  t.onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  cpSync(new URL('../public/artifacts/', import.meta.url), join(dir, 'artifacts'), { recursive: true })
  mkdirSync(join(dir, 'legacy/play/shared'), { recursive: true })
  mkdirSync(join(dir, 'legacy/play/human-in-the-loop'), { recursive: true })
  for (const file of ['LICENSE.txt', 'CREDITS.txt', 'Inter-LICENSE.txt', 'Archivo-LICENSE.txt',
    'Covered-By-Your-Grace-LICENSE.txt', 'Patrick-Hand-LICENSE.txt', 'Reenie-Beanie-LICENSE.txt', 'share.jpg',
    '_headers', 'robots.txt', 'legacy/play/shared/inter-latin-wght-normal.woff2']) {
    writeFileSync(join(dir, file), '')
  }
  const clean = run(dir)
  assert.equal(clean.status, 0, clean.stdout)
  for (const file of ['dr-anita-still.mp4', 'blazer.webm']) {
    const duplicate = join(dir, file.replace('.', '-abCD_12-.'))
    cpSync(join(dir, 'artifacts', file), duplicate)
    const result = run(dir)
    assert.equal(result.status, 1)
    assert(result.stdout.includes(file + ' must appear exactly once'))
    rmSync(duplicate)
  }
  writeFileSync(join(dir, 'legacy/play/human-in-the-loop/scenarios.json'), '[]')
  assert.equal(run(dir).status, 1)
})
