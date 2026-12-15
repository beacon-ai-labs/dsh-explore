import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash, createPublicKey, verify } from 'node:crypto'
import { appendFileSync, writeFileSync } from 'node:fs'

const repo = 'https://github.com/beacon-ai-labs/dsh-apps'
const registry = 'https://registry.npmjs.org/dsh-apps'
const feed = 'https://dshapp-prod-api-1010859795953.asia-east1.run.app/updates/stable.json'
const publicKey = createPublicKey({
  key: Buffer.from('MCowBQYDK2VwAyEAg4clMm8HoZKnRfw8ScfNIWnTgrGhD4/BKwv4JkbD/ds=', 'base64'),
  type: 'spki', format: 'der',
})
const files = ['LICENSE', 'README.md', 'README.zh.md', 'client.js', 'cordis.patch.yml',
  'dist/index.js', 'icon.svg', 'locale/en.json', 'locale/zh.json', 'package.json', 'services.json']
const digest = (algorithm, bytes, encoding = 'hex') => createHash(algorithm).update(bytes).digest(encoding)

/** Verify the released tarball without unpacking or running any of its contents. */
export function checkBundle({ version, archive, sum, envelope, readTag }) {
  const { payload, signature } = JSON.parse(envelope)
  assert.ok(verify(null, Buffer.from(payload), publicKey, Buffer.from(signature, 'base64')), 'Invalid stable signature')
  const stable = JSON.parse(payload)
  assert.equal(stable.name, 'dsh-apps')
  assert.equal(stable.stream, 'npm-stable-v1')
  assert.equal(stable.action, 'release', 'A rollback must not create a new npm version')
  assert.equal(stable.version, version, 'Stable feed and release differ')
  assert.equal(sum.trim(), digest('sha256', archive) + '  dsh-apps-' + version + '.tgz')
  const tar = (...args) => execFileSync('tar', args, { input: archive })
  const entries = tar('-tzf', '-').toString().trim().split('\n')
  assert.deepEqual(entries.sort(), files.map(path => 'package/' + path).sort())
  for (const file of files) {
    const body = tar('-xOzf', '-', 'package/' + file)
    assert.ok(body.equals(readTag(file)), 'Tag mismatch in ' + file)
  }
  const pkg = JSON.parse(readTag('package.json'))
  assert.equal(pkg.name, 'dsh-apps')
  assert.equal(pkg.version, version)
  assert.equal(pkg.repository.url, 'git+' + repo + '.git')
  assert.ok(!pkg.private && !pkg.scripts && !pkg.publishConfig)
  const hostHash = digest('sha256', JSON.stringify(Object.keys(stable.host).sort().map(path => [
    path, path.startsWith('locale/') ? JSON.parse(stable.host[path]).messages : stable.host[path],
  ])))
  const host = readTag('dist/index.js').toString()
  assert.ok(host.includes(stable.contract) && host.includes(hostHash), 'Unexpected bundled host')
  const ui = readTag('client.js').toString().split('/* dsh-apps:market */(')[1]?.split(')/* dsh-apps:end */')[0]
  assert.ok(ui && stable.ui.startsWith(ui) && /^export\{\w+ as default\};\s*$/.test(stable.ui.slice(ui.length)),
    'Unexpected bundled panel')
  return 'sha512-' + digest('sha512', archive, 'base64')
}

/** Treat an exact rerun as success and never overwrite a different build or move latest backwards. */
export function checkRegistry(record, version, integrity) {
  if (record === null) return false
  const latest = record['dist-tags'].latest
  const existing = record.versions[version]
  if (existing) {
    assert.equal(existing.dist.integrity, integrity, 'This version already exists with different bytes')
    assert.equal(latest, version, 'Review npm dist-tags before retrying')
    return true
  }
  assert.match(latest, /^\d+\.\d+\.\d+$/)
  assert.ok(version.localeCompare(latest, 'en', { numeric: true }) > 0, 'npm latest is newer')
  return false
}

async function read(url, redirect = 'error') {
  const response = await fetch(url, { cache: 'no-store', redirect, signal: AbortSignal.timeout(30000) })
  if (url === registry && response.status === 404) return null
  if (!response.ok) throw Error(url + ' HTTP ' + response.status)
  return Buffer.from(await response.arrayBuffer())
}

async function prepare() {
  const latest = await fetch(repo + '/releases/latest', { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  const tag = latest.headers.get('location')?.split('/').pop()
  assert.match(tag, /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  assert.equal(latest.headers.get('location'), repo + '/releases/tag/' + tag)
  if (process.env.RELEASE_TAG) assert.equal(process.env.RELEASE_TAG, tag, 'Only publish the latest release')
  const version = tag.slice(1)
  const file = 'dsh-apps-' + version + '.tgz'
  const url = repo + '/releases/download/' + tag + '/' + file
  const [archive, sum, envelope, record] = await Promise.all([
    read(url, 'follow'), read(url + '.sha256', 'follow'), read(feed), read(registry),
  ])
  const ref = 'refs/tags/' + tag
  const git = (...args) => execFileSync('git', args)
  const remote = git('ls-remote', '--refs', repo + '.git', ref).toString().split('\t')[0]
  assert.equal(git('rev-parse', ref).toString().trim(), remote, 'Local release tag differs from GitHub')
  const readTag = path => git('show', ref + ':' + path)
  const integrity = checkBundle({ version, archive, sum: sum.toString(), envelope, readTag })
  const exists = checkRegistry(record && JSON.parse(record), version, integrity)
  console.log('Verified', file, integrity, exists ? 'already published' : 'ready to publish')
  if (process.env.GITHUB_OUTPUT) {
    writeFileSync(file, archive, { flag: 'wx' })
    appendFileSync(process.env.GITHUB_OUTPUT, 'file=' + file + '\nversion=' + version + '\nexists=' + exists + '\n')
  }
}

if (import.meta.main) await prepare()
