import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateAdapterVersions } from '../../../tools/cli-package/adapter-versions.mjs'
import { satisfiesAdapterVersion } from '../compatibility.mjs'

const components = [{ id: 'button' }, { id: 'menu-button' }]
const minimums = { button: '1.3.0', 'menu-button': '1.4.1' }

test('requires a minimum for every template without inheriting another minimum', () => {
	assert.throws(
		() => validateAdapterVersions(components, { button: '1.3.0' }),
		/Missing or invalid minAdapterVersion for menu-button/,
	)
})

test('rejects invalid adapter minimums even when the ID is present', () => {
	for (const value of [
		null,
		1,
		'',
		'1.3',
		'^1.3.0',
		'1.03.0',
		'1.3.0-beta.1',
		'1.3.0+build',
		'1.3.9007199254740992',
	]) {
		assert.throws(
			() => validateAdapterVersions(components, { ...minimums, button: value }),
			/Missing or invalid minAdapterVersion for button/,
			String(value),
		)
	}
})

test('rejects minimums left behind by a removed template', () => {
	assert.throws(
		() => validateAdapterVersions(components, { ...minimums, removed: '1.3.0' }),
		/Unknown CLI component in min-adapter-versions.json: removed/,
	)
})

test('a caret below 1.0 keeps the minor and, for 0.0.x, the patch', () => {
	assert.equal(satisfiesAdapterVersion('0.4.1', '0.4.2'), false)
	assert.equal(satisfiesAdapterVersion('0.4.2', '0.4.2'), true)
	assert.equal(satisfiesAdapterVersion('0.4.3', '0.4.2'), true)
	assert.equal(satisfiesAdapterVersion('0.5.0', '0.4.2'), false)

	assert.equal(satisfiesAdapterVersion('0.0.2', '0.0.2'), true)
	assert.equal(satisfiesAdapterVersion('0.0.3', '0.0.2'), false)
	assert.equal(satisfiesAdapterVersion('0.1.0', '0.0.2'), false)
})

test('a stable adapter range allows build metadata and excludes prereleases and the next major', () => {
	assert.equal(satisfiesAdapterVersion('1.4.1+build', '1.4.1'), true)
	assert.equal(satisfiesAdapterVersion('1.5.0-beta.1', '1.4.1'), false)
	assert.equal(satisfiesAdapterVersion('2.0.0', '1.4.1'), false)
})
