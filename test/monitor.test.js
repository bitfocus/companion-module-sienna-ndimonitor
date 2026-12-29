import assert from 'node:assert/strict'
import { test } from 'node:test'
import { NdiMonitor, parseSources } from '../src/monitor.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('reads the source names', () => {
	const xml =
		'<?xml version="1.0"?>\n<NDI_SOURCES>\n<NAME>PC (Cam &amp; Mic)</NAME>\n<NAME>MAC (&#39;A&#x27;)</NAME>\n</NDI_SOURCES>'
	assert.deepEqual(parseSources(xml), ['PC (Cam & Mic)', "MAC ('A')"])
	assert.deepEqual(parseSources('<NDI_SOURCES></NDI_SOURCES>'), [])
})

test('keeps polling after an error', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	let running = false
	const paths = []
	t.mock.method(globalThis, 'fetch', async (url) => {
		if (!running) throw new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } })
		paths.push(new URL(url).pathname + new URL(url).search)
		return new Response(url.endsWith('ndisources.xml') ? '<NAME>A</NAME><NAME>B</NAME>' : 'B')
	})
	const statuses = []
	const device = new NdiMonitor(
		{ host: '10.0.0.1', polling: 1000 },
		{ onStatus: (status) => statuses.push(status), onLog: () => {}, onChange: () => {} },
	)
	t.after(() => device.destroy())
	await device.poll()
	assert.equal(statuses.at(-1), 'connection_failure')
	running = true
	t.mock.timers.tick(1000)
	await new Promise(setImmediate)
	assert.equal(statuses.at(-1), 'ok')
	assert.deepEqual([device.sources, device.currentSource], [['A', 'B'], 'B'])

	await device.setSource('PC (Cam & Mic)')
	assert.equal(paths.at(-1), '/setsource.xml?ndisource=PC%20(Cam%20%26%20Mic)')
})

test('the polling interval becomes a number', () => {
	const upgrade = (polling) => UpgradeScripts[0]({ currentConfig: {} }, { config: { polling } }).updatedConfig
	assert.deepEqual(upgrade('5000'), { polling: 5000 })
	assert.deepEqual(upgrade(''), { polling: 0 })
	assert.equal(upgrade(10_000), null)
})
