import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { buildScopedArchive, checkRegistry, verifyDownload, scopedName, tagRepository } from './npm-release.mjs'

const read = path => execFileSync('git', ['show', 'refs/tags/v0.5.5:' + path])
const version = '0.5.5'
const entry = (archive, file) => execFileSync('tar', ['-xOzf', '-', 'package/' + file], { input: archive })
const sha = bytes => 'sha512-' + createHash('sha512').update(bytes).digest('base64')

test('the scoped installer keeps the original plugin identity and signed runtime', () => {
  const archive = buildScopedArchive(read)
  assert.deepEqual(archive, buildScopedArchive(read))
  const pkg = JSON.parse(entry(archive, 'package.json'))
  assert.equal(pkg.name, '@beacon-ai-labs/dsh-explore')
  assert.deepEqual({ ...pkg, name: 'dsh-apps' }, JSON.parse(read('package.json')))
  assert.match(entry(archive, 'cordis.patch.yml').toString(), /id: dsh-apps\s+name: "@beacon-ai-labs\/dsh-explore"/)
  assert.equal(entry(archive, 'client.js').toString().replace(scopedName, 'dsh-apps'), read('client.js').toString())
  for (const file of ['dist/index.js', 'locale/en.json', 'locale/zh.json', 'services.json', 'icon.svg', 'LICENSE']) {
    assert.deepEqual(entry(archive, file), read(file))
  }
  for (const file of ['README.md', 'README.zh.md']) {
    const text = entry(archive, file).toString()
    assert.ok(text.includes('\n' + scopedName + '\n'))
    assert.ok(text.indexOf('https://covers.dshapp.ai/') < text.indexOf('\n' + scopedName + '\n'))
  }
})

test('fail closed when DSH changes its bundle format', () => {
  for (const name of ['cordis.patch.yml', 'client.js', 'package.json']) {
    assert.throws(() => buildScopedArchive(path => path === name ? Buffer.from('{}') : read(path)))
  }
})

test('the scoped first release can replace only its own staging placeholder', () => {
  const placeholder = { name: scopedName, versions: { '0.0.0-stage': {} }, 'dist-tags': { latest: '0.0.0-stage' } }
  assert.equal(checkRegistry(placeholder, version, 'hash', scopedName), false)
  assert.equal(checkRegistry(placeholder, version, 'hash'), false)
  const record = { name: scopedName, versions: { [version]: { dist: { integrity: 'hash' } } }, 'dist-tags': { latest: version } }
  assert.equal(checkRegistry(record, version, 'hash', scopedName), true)
  assert.throws(() => checkRegistry(record, version, 'other', scopedName))
  assert.throws(() => checkRegistry(record, '0.5.4', 'hash', scopedName))
})

test('wait for npm metadata before downloading and compare the actual bytes', async () => {
  const archive = Buffer.from('installer')
  const meta = { name: scopedName, version, dist: { integrity: sha(archive) } }
  const paths = []
  const responses = [new Response('', { status: 404 }), Response.json(meta), new Response(archive)]
  await verifyDownload(scopedName, version, archive, async url => { paths.push(url); return responses.shift() }, 0, 3)
  assert.equal(paths.length, 3)
  assert.equal(paths[0], paths[1])
  assert.ok(paths[2].includes('/@beacon-ai-labs/dsh-explore/-/dsh-explore-0.5.5.tgz'))
  await assert.rejects(verifyDownload(scopedName, version, archive, async url => url.includes('.tgz') ? new Response('bad') : Response.json(meta), 0, 2))
  await assert.rejects(verifyDownload(scopedName, version, archive, async () => new Response('', { status: 404 }), 0, 2))
})

test('the installer points to the renamed repository while published tags remain verifiable', () => {
  assert.equal(tagRepository('0.5.8'), 'https://github.com/beacon-ai-labs/dsh-apps')
  assert.equal(tagRepository('0.5.9'), 'https://github.com/beacon-ai-labs/dsh-explore')
  assert.equal(tagRepository('0.5.10'), 'https://github.com/beacon-ai-labs/dsh-explore')
})

test('the release workflow publishes only the scoped npm package', async () => {
  const workflow = readFileSync('.github/workflows/publish-npm.yml', 'utf8')
  assert.ok(workflow.includes('PACKAGE_NAME: "' + scopedName + '"'))
  assert.doesNotMatch(workflow, /matrix:|PACKAGE_NAME: dsh-apps/)
  assert.throws(() => checkRegistry(null, version, 'hash', 'dsh-apps'))
  await assert.rejects(verifyDownload('dsh-apps', version, Buffer.alloc(0), () => {
    throw new Error('Unexpected request')
  }), /dsh-explore/)
})

test('current installation guides direct users to a single npm package', () => {
  for (const path of ['README.md', 'README.zh.md']) {
    const guide = readFileSync(path, 'utf8')
    assert.ok(guide.includes('https://www.npmjs.com/package/' + scopedName))
    assert.doesNotMatch(guide, /npmjs\.com\/package\/dsh-apps|Both packages|两个包只装一个/)
  }
})

test('direct Git installs use the same module registration and stable ID as npm', () => {
  const pkg = JSON.parse(readFileSync('package.json'))
  assert.equal(pkg.name, scopedName)
  const archive = buildScopedArchive(readFileSync)
  for (const file of ['package.json', 'cordis.patch.yml', 'client.js']) {
    assert.ok(entry(archive, file).equals(readFileSync(file)), file + ' differs from the registry installer')
  }
  assert.match(entry(archive, 'cordis.patch.yml').toString(), /id: dsh-apps\s+name: "@beacon-ai-labs\/dsh-explore"/)
  assert.ok(entry(archive, 'client.js').toString().startsWith('window.__ModuleLoader__.load({id:"' + scopedName + '"'))
  for (const file of ['client.js', 'cordis.patch.yml']) {
    assert.throws(() => buildScopedArchive(path => path === file ? read(path) : readFileSync(path)))
  }
})

test('Discover resolves the scoped installer even when the original tag predates the rename', () => {
  const { plugins } = JSON.parse(readFileSync('index.json'))
  assert.deepEqual(plugins.map(plugin => plugin.name), [scopedName])
  assert.ok(plugins[0].versions.length > 0)
  for (const { version, source } of plugins[0].versions) {
    if (source.type === 'npm') {
      assert.equal(version, '0.5.9')
      assert.deepEqual(source, { type: 'npm' })
      continue
    }
    const tag = 'refs/tags/v' + version
    const sha = execFileSync('git', ['rev-parse', tag + '^{commit}'], { encoding: 'utf8' }).trim()
    assert.deepEqual(source, { type: 'git', url: tagRepository(version), commit: sha })
    assert.equal(JSON.parse(execFileSync('git', ['show', tag + ':package.json'])).name, scopedName)
  }
})

test('market previews use existing repository images outside the installer', () => {
  const paths = JSON.parse(readFileSync('screenshots.json'))
  assert.ok(Array.isArray(paths) && paths.length > 0 && paths.length <= 8)
  assert.equal(new Set(paths).size, paths.length)
  const pkg = JSON.parse(readFileSync('package.json'))
  for (const path of paths) {
    assert.match(path, /^\.github\/screenshots\/[\w-]+\.(?:jpg|png|webp)$/)
    assert.ok(readFileSync(path).length > 0)
    assert.ok(!pkg.files.includes(path))
  }
  assert.ok(!pkg.files.includes('screenshots.json'))
})

test('all new versions share a single signed package descriptor', async () => {
  const { releaseFeed } = await import('./npm-release.mjs')
  const base = 'https://dshapp-prod-api-1010859795953.asia-east1.run.app/updates/'
  assert.equal(releaseFeed('0.5.9'), base + 'stable.json')
  assert.equal(releaseFeed('0.6.0'), base + '0.6/stable.json')
  for (const version of ['0.6.2', '0.6.12', '0.7.0', '1.0.0']) assert.equal(releaseFeed(version), base + 'package.json')
  assert.throws(() => releaseFeed('latest'))
})

test('the installer must embed the exact default export, including dollar signs in minified names', async () => {
  const { checkPanel } = await import('./npm-release.mjs')
  for (const name of ['a', '$r', 'x$2']) {
    const panel = 'function ' + name + '(){return 1}'
    const signed = panel + 'export{' + name + ' as default};\n'
    checkPanel(panel, signed)
    assert.throws(() => checkPanel(panel, signed.replace('return 1', 'return 2')))
    assert.throws(() => checkPanel(panel, signed.replace('{' + name + ' as', '{other as')))
    assert.throws(() => checkPanel(panel, signed + 'extra()'))
    assert.throws(() => checkPanel(undefined, signed))
  }
})

test('a tagged signature authorizes the next npm upload while clients stay on the current release', async () => {
  const { generateKeyPairSync, sign } = await import('node:crypto')
  const { publicationEnvelope } = await import('./npm-release.mjs')
  const { publicKey, privateKey } = generateKeyPairSync('ed25519')
  const envelope = (version, serial, extra = {}) => {
    const payload = JSON.stringify({ name: scopedName, stream: 'dsh-package-v1', action: 'release',
      version, peak: version, serial, integrity: sha(Buffer.from(version)), ...extra })
    return JSON.stringify({ payload, signature: sign(null, Buffer.from(payload), privateKey).toString('base64') })
  }
  const live = envelope('0.6.8', 16)
  const staged = envelope('0.6.9', 17)
  const pick = (candidate, active = live) => publicationEnvelope('0.6.9', active, file => {
    assert.equal(file, '.github/package-release.json')
    return Buffer.from(candidate)
  }, publicKey)
  assert.equal(pick(staged), staged)
  assert.equal(publicationEnvelope('0.6.8', live, () => assert.fail('old tag has no descriptor'), publicKey), live)
  for (const bad of [staged.replace('0.6.9', '0.6.0'), envelope('0.6.9', 16), envelope('0.6.9', 18),
    envelope('0.6.9', 17, { name: 'other' }), envelope('0.6.9', 17, { action: 'rollback' }),
    envelope('0.6.10', 17), '{}']) assert.throws(() => pick(bad))
  assert.throws(() => pick(staged, live.replace('0.6.8', '0.6.3')))
  assert.throws(() => pick(staged, envelope('0.6.7', 16, { action: 'rollback', peak: '0.6.9' })))
})
