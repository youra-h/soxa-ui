import { svelte } from '@sveltejs/vite-plugin-svelte'
import { JSDOM } from 'jsdom'
import { createServer, isRunnableDevEnvironment } from 'vite'
import { expect, it } from 'vitest'

it('renders chart styles on the server from the published authoring entry', async () => {
	const vite = await createServer({
		root: import.meta.dirname,
		configFile: false,
		plugins: [
			svelte(),
			{
				name: 'soxa:without-optimizer',
				configEnvironment(_name, config) {
					config.optimizeDeps = { noDiscovery: true, include: [] }
				},
			},
		],
		server: { middlewareMode: true, hmr: false, ws: false, watch: null },
		ssr: { noExternal: ['@soxa-ui/svelte'] },
		appType: 'custom',
	})

	try {
		const { ssr } = vite.environments
		if (!isRunnableDevEnvironment(ssr)) throw new Error('Expected a runnable SSR environment')

		const { default: Consumer } = await ssr.runner.import('/svelte-style.svelte')
		const { render } = await ssr.runner.import<typeof import('svelte/server')>('svelte/server')
		const styles = {
			'--sop-chart-series-color': 'var(--so-color-primary)',
			transform: 'translate(12px, 24px)',
			opacity: '1',
			transition: 'opacity 0ms ease, transform 250ms ease',
		}

		const body = render(Consumer, { props: { styles } }).body
		const dom = new JSDOM(body)
		try {
			const { document } = dom.window
			const authored = document.querySelector<HTMLElement>('#authoring')
			const chart = document.querySelector<HTMLElement>('#chart')

			if (!authored || !chart) throw new Error('Missing SSR style targets')

			for (const [name, value] of Object.entries(styles)) {
				expect(authored.style.getPropertyValue(name)).toBe(value)
				expect(authored.style.getPropertyValue(name)).toBe(
					chart.style.getPropertyValue(name),
				)
			}
		} finally {
			dom.window.close()
		}

		const empty = render(Consumer, { props: { styles: {} } }).body
		expect(empty).toContain('<span id="authoring"></span>')
		expect(empty).toContain('<span id="chart"></span>')
	} finally {
		await vite.close()
	}
}, 30_000)
