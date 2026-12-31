import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { build } from 'vite'

const rows = Number(process.argv[2] ?? 200)
const rate = Number(process.argv[3] ?? 4)
const sources = ['click', 'timer']

assert.ok(Number.isInteger(rows) && rows > 0)
assert.ok(Number.isFinite(rate) && rate >= 1)

await mkdir('reports/react-prop-frames', { recursive: true })
const output = await mkdtemp('reports/react-prop-frames/run-')

const [bundle] = await build({
	configFile: false,
	logLevel: 'error',
	resolve: {
		alias: {
			'@soxa-ui/core': resolve('packages/core/src'),
			'@soxa-ui/plugins': resolve('packages/plugins/src'),
			'@soxa-ui/setup': resolve('packages/setup/index.ts'),
			'@soxa-ui/react': resolve('packages/ui/react/src/index.ts'),
		},
	},
	define: { 'process.env.NODE_ENV': '"production"' },
	build: {
		write: false,
		lib: {
			entry: resolve(import.meta.dirname, 'scenario.jsx'),
			formats: ['iife'],
			name: 'Scenario',
		},
	},
})

const browser = await chromium.launch()

try {
	const page = await browser.newPage({ viewport: { width: 320, height: 160 } })
	const errors = []
	page.on('pageerror', (error) => errors.push(error.message))
	page.on('console', (message) => {
		if (['warning', 'error'].includes(message.type())) errors.push(message.text())
	})

	await page.setContent('<div id="root"></div>')
	await page.addStyleTag({
		content:
			'output,.so-button,input {display:block;font:24px monospace} .so-button:disabled {background:orange}',
	})
	await page.evaluate((count) => {
		window.rows = count
	}, rows)
	await page.addScriptTag({ content: bundle.output[0].code })
	await page.waitForFunction(() => window.trace?.samples.length >= 3)

	const session = await page.context().newCDPSession(page)
	await session.send('Emulation.setCPUThrottlingRate', { rate })

	const images = []
	session.on('Page.screencastFrame', ({ sessionId, data }) => {
		images.push(Buffer.from(data, 'base64'))
		void session.send('Page.screencastFrameAck', { sessionId })
	})
	await session.send('Page.startScreencast', { format: 'png' })

	const runs = []
	let step = 0

	for (const source of sources) {
		// Sweep all 17 timer offsets three times and use the same sample size for clicks.
		for (let i = 0; i < 51; i++) {
			step++
			await page.click('#' + source)
			await page.waitForFunction(
				(expected) => {
					const frames = window.trace.samples.slice(-2)
					return frames.every(
						(sample) => sample.kind === 'frame' && sample.parent === expected,
					)
				},
				String(step),
				{ timeout: 3000 },
			)

			const samples = await page.evaluate(() => {
				const log = window.trace.samples
				return log.slice(log.findLastIndex((sample) => sample.kind === 'start'))
			})

			// A frame before the parent commits still belongs to the previous step.
			const current = samples.filter((sample) => sample.parent === String(step))
			const stale = (sample) =>
				sample.disabled !== (step % 2 === 1) || sample.value !== String(step)

			assert.ok(current.some((sample) => sample.kind === 'commit'))
			assert.ok(current.some((sample) => sample.kind === 'frame'))
			runs.push({
				source,
				step,
				stale: current.some((sample) => sample.kind === 'frame' && stale(sample)),
				samples,
			})
		}
	}

	await session.send('Page.stopScreencast')

	const react = await page.evaluate(() => window.trace.version)
	const metadata = { chromium: browser.version(), react, rows, rate }

	await writeFile(resolve(output, 'trace.json'), JSON.stringify({ ...metadata, runs }, null, 2))
	await Promise.all(images.map((image, i) => writeFile(resolve(output, i + '.png'), image)))

	console.log({ ...metadata, output, images: images.length })

	for (const source of sources) {
		const group = runs.filter((run) => run.source === source)
		console.log(source, { stale: group.filter((run) => run.stale).length, total: group.length })
	}

	assert.deepEqual(errors, [])
	assert.ok(!runs.some((run) => run.stale), 'Stale controls at a frame boundary')
} finally {
	await browser.close()
}
