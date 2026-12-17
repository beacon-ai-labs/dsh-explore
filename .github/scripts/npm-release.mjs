import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash, createPublicKey, verify } from 'node:crypto'
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const repo = 'https://github.com/beacon-ai-labs/dsh-explore'
const pluginId = 'dsh-apps'
export const scopedName = '@beacon-ai-labs/dsh-explore'
const registryURL = name => 'https://registry.npmjs.org/' + name.replace('/', '%2f')

/** Select only a reviewed installer family before comparing the signed release. */
export function releaseFeed(version) {
  const base = 'https://dshapp-prod-api-1010859795953.asia-east1.run.app/updates/'
  if (/^0\.5\.[2-9]$/.test(version)) return base + 'stable.json'
  if (version === '0.6.0') return base + '0.6/stable.json'
  if (/^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(version) &&
      version.localeCompare('0.6.2', 'en', { numeric: true }) >= 0) return base + 'package.json'
  throw new Error('Review the update channel for this installer version')
}

const publicKey = createPublicKey({
  key: Buffer.from('MCowBQYDK2VwAyEAg4clMm8HoZKnRfw8ScfNIWnTgrGhD4/BKwv4JkbD/ds=', 'base64'),
  type: 'spki', format: 'der',
})
const files = ['LICENSE', 'README.md', 'README.zh.md', 'client.js', 'cordis.patch.yml',
  'dist/index.js', 'icon.svg', 'locale/en.json', 'locale/zh.json', 'package.json', 'services.json']
const digest = (algorithm, bytes, encoding = 'hex') => createHash(algorithm).update(bytes).digest(encoding)

/** Tags predating the repository rename retain their original package metadata. */
export function tagRepository(version) {
  return /^0\.5\.[2-8]$/.test(version) ? 'https://github.com/beacon-ai-labs/dsh-apps' : repo
}

export function checkPanel(embedded, signed) {
  const name = /^function ([a-zA-Z_$][\w$]*)\(/.exec(embedded)?.[1]
  assert.ok(name && signed.trimEnd() === embedded + 'export{' + name + ' as default};',
    'Unexpected bundled panel')
}

function authenticatedPayload(envelope, key) {
  const { payload, signature } = JSON.parse(envelope)
  assert.equal(typeof payload, 'string')
  assert.equal(typeof signature, 'string')
  assert.ok(verify(null, Buffer.from(payload), key, Buffer.from(signature, 'base64')), 'Invalid release signature')
  return JSON.parse(payload)
}

/** Authorize a new npm upload from its immutable tag while clients still see the previous release.
 * A rerun of an active or legacy release works without adding files to historical tags. */
export function publicationEnvelope(version, live, readTag, key = publicKey) {
  if (!releaseFeed(version).endsWith('/package.json')) return live
  const active = authenticatedPayload(live, key)
  assert.equal(active.stream, 'dsh-package-v1')
  assert.equal(active.name, scopedName)
  assert.ok(Number.isSafeInteger(active.serial) && active.serial > 0)
  if (active.version === version) return live
  assert.match(active.peak, /^\d+\.\d+\.\d+$/)
  assert.ok(version.localeCompare(active.peak, 'en', { numeric: true }) > 0, 'Version already released')
  const envelope = readTag('.github/package-release.json').toString().trim()
  const next = authenticatedPayload(envelope, key)
  assert.equal(next.name, scopedName)
  assert.equal(next.stream, 'dsh-package-v1')
  assert.equal(next.action, 'release')
  assert.equal(next.version, version)
  assert.equal(next.peak, version)
  assert.equal(next.serial, active.serial + 1, 'Refresh the signed descriptor after a channel change')
  return envelope
}

/** Verify the released tarball without unpacking or running any of its contents. */
export function checkBundle({ version, archive, sum, envelope, readTag }) {
  const stable = authenticatedPayload(envelope, publicKey)
  const complete = releaseFeed(version).endsWith('/package.json')
  assert.equal(stable.name, complete ? scopedName : pluginId)
  assert.equal(stable.stream, complete ? 'dsh-package-v1' : 'npm-stable-v1')
  assert.equal(stable.action, 'release', 'A rollback must not create a new npm version')
  assert.equal(stable.version, version, 'Signed installer and release differ')
  assert.equal(sum.trim(), digest('sha256', archive) + '  dsh-apps-' + version + '.tgz')
  const tar = (...args) => execFileSync('tar', args, { input: archive })
  const entries = tar('-tzf', '-').toString().trim().split('\n')
  assert.deepEqual(entries.sort(), files.map(path => 'package/' + path).sort())
  for (const file of files) {
    const body = tar('-xOzf', '-', 'package/' + file)
    assert.ok(body.equals(readTag(file)), 'Tag mismatch in ' + file)
  }
  const pkg = JSON.parse(readTag('package.json'))
  // The immutable releases through v0.5.9 predate the scoped Git installer.
  assert.equal(pkg.name, /^0\.5\.[2-9]$/.test(version) ? pluginId : scopedName)
  assert.equal(pkg.version, version)
  const source = tagRepository(version)
  assert.equal(pkg.repository.url, 'git+' + source + '.git')
  if (source === repo) assert.equal(pkg.homepage, 'https://dshapp.ai/')
  assert.ok(!pkg.private && !pkg.scripts && !pkg.publishConfig)
  if (complete) {
    assert.equal(stable.peak, version)
    assert.equal(stable.integrity, 'sha512-' + digest('sha512', archive, 'base64'))
    assert.equal(readTag('cordis.patch.yml').toString(), '- insert:\n    - id: dsh-apps\n      name: "' + scopedName + '"\n')
    assert.ok(readTag('client.js').toString().startsWith('window.__ModuleLoader__.load({id:"' + scopedName + '",factory('))
    return stable.integrity
  }
  const hostHash = digest('sha256', JSON.stringify(Object.keys(stable.host).sort().map(path => [
    path, path.startsWith('locale/') ? JSON.parse(stable.host[path]).messages : stable.host[path],
  ])))
  const host = readTag('dist/index.js').toString()
  assert.ok(host.includes(stable.contract) && host.includes(hostHash), 'Unexpected bundled host')
  const ui = readTag('client.js').toString().split('/* dsh-apps:market */(')[1]?.split(')/* dsh-apps:end */')[0]
  checkPanel(ui, stable.ui)
  return 'sha512-' + digest('sha512', archive, 'base64')
}

/** Reuse the verified release and its single DSH panel. Only the module loader and installer use the scoped name. */
export function buildScopedArchive(readTag) {
  const pkg = JSON.parse(readTag('package.json'))
  assert.ok(pkg.name === pluginId || pkg.name === scopedName)
  const legacy = pkg.name === pluginId
  assert.ok(!pkg.private && !pkg.scripts && !pkg.publishConfig)
  assert.deepEqual(['package.json', ...pkg.files].sort(), [...files].sort())
  const patch = readTag('cordis.patch.yml').toString()
  const registration = legacy ? pluginId : JSON.stringify(scopedName)
  assert.equal(patch, '- insert:\n    - id: dsh-apps\n      name: ' + registration + '\n')
  const loader = 'window.__ModuleLoader__.load({id:' + JSON.stringify(pkg.name) + ',factory('
  const client = readTag('client.js').toString()
  assert.ok(client.startsWith(loader), 'Unknown DSH client registration')
  const dir = mkdtempSync(join(tmpdir(), 'dsh-explore-'))
  try {
    const contents = new Map()
    for (const file of files) {
      let data = readTag(file)
      if (legacy && file === 'package.json') data = JSON.stringify({ ...pkg, name: scopedName }, null, 2) + '\n'
      if (legacy && file === 'cordis.patch.yml') data = patch.replace('name: dsh-apps', 'name: "' + scopedName + '"')
      if (legacy && file === 'client.js') data = client.replace(loader, loader.replace(pluginId, scopedName))
      if (file.startsWith('README')) data = scopedGuide(file, pkg.version, data.toString())
      const path = join(dir, file)
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, data, { mode: 0o644 })
      contents.set(file, Buffer.from(data))
    }
    const result = execFileSync('npm', ['pack', '--ignore-scripts', '--json'], { cwd: dir, encoding: 'utf8' })
    const [info] = JSON.parse(result)
    assert.equal(info.filename, 'beacon-ai-labs-dsh-explore-' + pkg.version + '.tgz')
    const bytes = readFileSync(join(dir, info.filename))
    const tar = (...args) => execFileSync('tar', args, { input: bytes })
    const paths = tar('-tzf', '-').toString().trim().split('\n').sort()
    assert.deepEqual(paths, files.map(file => 'package/' + file).sort())
    for (const [file, expected] of contents) {
      assert.ok(tar('-xOzf', '-', 'package/' + file).equals(expected), 'Packing changed ' + file)
    }
    return bytes
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/** The first scoped release includes the reviewed gallery-first documentation published after the original tag. */
function scopedGuide(path, version, source) {
  if (version === '0.5.5') {
    source = execFileSync('git', ['show', '8ee270efb8bf515b4ec7dff567d1e816148d4d03:' + path], { encoding: 'utf8' })
  }
  // Reproduce the immutable pre-rename downloads only. Current tags already use the scoped name.
  if (source.includes('\n' + scopedName + '\n')) return source
  assert.match(version, /^0\.5\.[5-8]$/, 'The installation guide must use the scoped package name')
  const intro = path === 'README.md'
    ? 'This is the same plugin as [`dsh-apps`](https://www.npmjs.com/package/dsh-apps). Install only one. If you already have DSH Explore, keep your current installation.'
    : '这个包与 [`dsh-apps`](https://www.npmjs.com/package/dsh-apps) 是同一款插件，二选一即可。已经安装 DSH Explore 的用户无需重复安装。'
  const heading = path === 'README.md' ? '## Install\n' : '## 安装\n'
  assert.ok(source.includes(heading))
  assert.ok(source.includes('\ndsh-apps\n'), 'Update the scoped installation instructions')
  return source.replace('https://www.npmjs.com/package/dsh-apps', 'https://www.npmjs.com/package/' + scopedName)
    .replaceAll('`dsh-apps`', '`' + scopedName + '`')
    .replaceAll('\ndsh-apps\n', '\n' + scopedName + '\n')
    .replaceAll(' -w dsh-apps', ' -w ' + scopedName)
    .replace(heading, heading + '\n' + intro + '\n')
}

/** Wait for asynchronous npm publication without caching a missing tarball on the CDN. */
export async function verifyDownload(name, version, archive, request = fetch, delay = 10000, attempts = 60) {
  assert.equal(name, scopedName)
  assert.match(version, /^\d+\.\d+\.\d+$/)
  const metadata = registryURL(name) + '/' + version
  const file = name.split('/').pop() + '-' + version + '.tgz'
  const url = 'https://registry.npmjs.org/' + name + '/-/' + file
  const integrity = 'sha512-' + digest('sha512', archive, 'base64')
  const get = target => request(target, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30000) })
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt) await wait(delay)
    const response = await get(metadata)
    if (response.status === 404) continue
    assert.ok(response.ok, 'npm metadata returned ' + response.status)
    const pkg = await response.json()
    assert.equal(pkg.name, name)
    assert.equal(pkg.version, version)
    assert.equal(pkg.dist.integrity, integrity)
    const download = await get(url)
    if (download.status === 404) continue
    assert.ok(download.ok, 'npm download returned ' + download.status)
    assert.ok(Buffer.from(await download.arrayBuffer()).equals(archive), 'Unexpected npm tarball')
    console.log('Verified public npm download', name, version)
    return
  }
  throw Error('npm is still processing ' + name + '@' + version + '. Check the registry before retrying.')
}

/** Treat an exact rerun as success and never overwrite a different build or move latest backwards. */
export function checkRegistry(record, version, integrity, name = scopedName) {
  assert.equal(name, scopedName)
  if (record === null) return false
  if (record.name !== undefined) assert.equal(record.name, name)
  const latest = record['dist-tags'].latest
  const existing = record.versions[version]
  if (existing) {
    assert.equal(existing.dist.integrity, integrity, 'This version already exists with different bytes')
    assert.equal(latest, version, 'Review npm dist-tags before retrying')
    return true
  }
  if (record.name === scopedName && latest === '0.0.0-stage') {
    assert.deepEqual(Object.keys(record.versions), [latest])
    return false
  }
  assert.match(latest, /^\d+\.\d+\.\d+$/)
  assert.ok(version.localeCompare(latest, 'en', { numeric: true }) > 0, 'npm latest is newer')
  return false
}

async function read(url, redirect = 'error') {
  const response = await fetch(url, { cache: 'no-store', redirect, signal: AbortSignal.timeout(30000) })
  if (url === registryURL(scopedName) && response.status === 404) return null
  if (!response.ok) throw Error(url + ' HTTP ' + response.status)
  return Buffer.from(await response.arrayBuffer())
}

async function prepare(name) {
  assert.equal(name, scopedName)
  const registry = registryURL(name)
  const latest = await fetch(repo + '/releases/latest', { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  const tag = latest.headers.get('location')?.split('/').pop()
  assert.match(tag, /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  assert.equal(latest.headers.get('location'), repo + '/releases/tag/' + tag)
  if (process.env.RELEASE_TAG) assert.equal(process.env.RELEASE_TAG, tag, 'Only publish the latest release')
  const version = tag.slice(1)
  const file = 'dsh-apps-' + version + '.tgz'
  const url = repo + '/releases/download/' + tag + '/' + file
  const [archive, sum, live, record] = await Promise.all([
    read(url, 'follow'), read(url + '.sha256', 'follow'), read(releaseFeed(version)), read(registry),
  ])
  const ref = 'refs/tags/' + tag
  const git = (...args) => execFileSync('git', args)
  const remote = git('ls-remote', '--refs', repo + '.git', ref).toString().split('\t')[0]
  assert.equal(git('rev-parse', ref).toString().trim(), remote, 'Local release tag differs from GitHub')
  const readTag = path => git('show', ref + ':' + path)
  const envelope = publicationEnvelope(version, live, readTag)
  checkBundle({ version, archive, sum: sum.toString(), envelope, readTag })
  // A package release goes to npm unchanged, including its compression and file metadata.
  const bytes = releaseFeed(version).endsWith('/package.json') ? archive : buildScopedArchive(readTag)
  const filename = 'beacon-ai-labs-dsh-explore-' + version + '.tgz'
  const integrity = 'sha512-' + digest('sha512', bytes, 'base64')
  const exists = checkRegistry(record && JSON.parse(record), version, integrity, name)
  console.log('Verified', filename, integrity, exists ? 'already published' : 'ready to publish')
  if (process.env.GITHUB_OUTPUT) {
    writeFileSync(filename, bytes, { flag: 'wx' })
    appendFileSync(process.env.GITHUB_OUTPUT, 'file=' + filename + '\nversion=' + version + '\nexists=' + exists + '\n')
  }
}

if (import.meta.main) {
  const name = process.env.PACKAGE_NAME || scopedName
  if (process.argv[2] === 'verify') {
    await verifyDownload(name, process.env.RELEASE_VERSION, readFileSync(process.env.ARCHIVE))
  } else {
    await prepare(name)
  }
}
