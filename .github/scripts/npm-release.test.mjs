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
