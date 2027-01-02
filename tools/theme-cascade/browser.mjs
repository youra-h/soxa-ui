import { strict as assert } from 'node:assert'
import { once } from 'node:events'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { compile } from '@tailwindcss/node'
import { chromium, firefox, webkit } from 'playwright'

const root = resolve(import.meta.dirname, '../..')
const { values } = parseArgs({
	options: {
		baseline: { type: 'boolean', default: false },
		browser: { type: 'string', default: 'chromium' },
		'css-dir': { type: 'string' },
		out: { type: 'string' },
	},
})
const browsers = { chromium, firefox, webkit }
const browserType = browsers[values.browser]
assert.ok(browserType, 'Choose chromium, firefox, or webkit')

const families = ['oren', 'burg']
const themes = families.flatMap((family) => [family, `${family}-dark`])
const packageDirs = Object.fromEntries(
	families.map((family) => [family, join(root, 'packages/themes', family)]),
)
const cssPaths = Object.fromEntries(
	families.map((family) => [
		family,
		values['css-dir'] ? resolve(values['css-dir'], family) : join(packageDirs[family], 'dist'),
	]),
)
const output = resolve(
	values.out ??
		join(root, 'dist/artifacts/theme-cascade', values.baseline ? 'baseline' : values.browser),
)

const utilityClass = 'rounded-[33px]'
const utilitySelector = 'button[class~="rounded-[33px]"]'
const utilityCss = `@layer utilities { ${utilitySelector} { border-radius: 33px } }`
const extensionCss = `@layer theme, reset, base, components, utilities;
@layer components.so, components.so-test;
@layer components.so-test { .so-button.probe-extension { border-radius: 22px } }`
const tailwind = await compile(
	`
	@layer theme, reset, base, components, utilities;
	@import 'tailwindcss/theme.css' layer(theme);
	@import 'tailwindcss/preflight.css' layer(reset);
	@import 'tailwindcss/utilities.css' layer(utilities) source(none);
`,
	{
		base: root,
		onDependency() {},
	},
)
const tailwindCss = tailwind.build([utilityClass])
assert.ok(tailwindCss.includes('33px'), 'Tailwind must generate the test utility')

const button = (id, label, classes = '', attributes = '') =>
	`<button type="button" class="so-button ${classes}" data-probe="${id}" ${attributes}>${label}</button>`
const panel = (id, attributes = '') =>
	`<div class="so-select__panel" data-probe="${id}" ${attributes}>Option</div>`
const otherScheme = (theme) => (theme.endsWith('-dark') ? theme.slice(0, -5) : `${theme}-dark`)
const familyOf = (theme) => theme.split('-')[0]
const otherTheme = (theme) =>
	familyOf(theme) === 'oren' ? theme.replace('oren', 'burg') : theme.replace('burg', 'oren')
const entry = (family, selection) =>
	`/css/${family}/${selection === 'full' ? 'index.css' : `components/${selection}.css`}`

/** Creates equal probes for sibling themes, nested themes and a panel carrying its own theme. */
function fixture(theme, paired, implicit) {
	const other = otherTheme(theme)
	const themeAttr = (name, role) => `data-so-theme="${name}" data-theme-probe="${role}"`
	const plain = `
		${button('plain', theme)}
		${button('extension', 'Extension', 'probe-extension')}
		${button('utility', 'Utility', `probe-extension ${utilityClass}`)}
		${button('custom', 'Custom', `probe-extension probe-custom ${utilityClass}`)}
		${button('root', 'Theme on button', '', themeAttr(theme, 'main'))}
		${panel('local-panel')}
	`
	const nested = paired
		? `
		<section ${themeAttr(other, 'other')}>
			${button('other', other)}
			${panel('portal', themeAttr(theme, 'main'))}
			<div ${themeAttr(theme, 'main')}>${button('nested', theme)}</div>
			<div data-so-theme="${otherScheme(other)}">${button('opposite-scheme', otherScheme(other))}</div>
		</section>
	`
		: panel('portal', themeAttr(theme))

	return `
		<section ${implicit ? '' : themeAttr(theme, 'main')}>${plain}${nested}</section>
		${paired ? `<section ${themeAttr(other, 'other')}>${button('sibling', other)}</section>` : ''}
		<button type="button" data-probe="page-button">Page button</button>
	`
}

/** Serves the built files unchanged, including relative imports used by the component entries. */
async function serveCss() {
	const server = createServer(async (request, response) => {
		const match = /^\/css\/(oren|burg)\/([\w./-]+\.css)$/.exec(request.url)

		if (request.url === '/') {
			response.writeHead(200, { 'Content-Type': 'text/html' })
			response.end(
				'<!doctype html><html lang="en"><title>Theme cascade</title><body></body></html>',
			)
			return
		}

		if (!match) {
			response.writeHead(404).end()
			return
		}

		const [, family, name] = match
		const base = cssPaths[family]
		const path = resolve(base, name)

		if (relative(base, path).startsWith('..')) {
			response.writeHead(404).end()
			return
		}

		try {
			const css = await readFile(path)

			response.writeHead(200, { 'Content-Type': 'text/css' }).end(css)
		} catch {
			response.writeHead(404).end()
		}
	})

	server.listen(0, '127.0.0.1')
	await once(server, 'listening')

	return { server, url: `http://127.0.0.1:${server.address().port}/` }
}

/** Captures visual properties and a shared token on each element in settled styles. */
async function measure(page) {
	return page.locator('[data-probe]').evaluateAll((elements) =>
		Object.fromEntries(
			elements.map((element) => {
				const style = getComputedStyle(element)

				return [
					element.dataset.probe,
					{
						background: style.backgroundColor,
						border: style.borderTopWidth,
						borderColor: style.borderTopColor,
						radius: style.borderTopLeftRadius,
						color: style.color,
						scheme: style.colorScheme,
						fontSize: style.fontSize,
						weight: style.fontWeight,
						padding: style.paddingInlineStart,
						opacity: style.opacity,
						shadow: style.boxShadow,
						radiusToken: style.getPropertyValue('--so-radius').trim(),
						textToken: style.getPropertyValue('--so-component-text').trim(),
					},
				]
			}),
		),
	)
}

const results = {}
const differences = []

function check(label, actual, expected) {
	try {
		assert.deepEqual(actual, expected)
	} catch {
		const detail =
			typeof expected === 'object'
				? Object.fromEntries(
						Object.keys(expected)
							.filter((key) => actual[key] !== expected[key])
							.map((key) => [key, { expected: expected[key], actual: actual[key] }]),
					)
				: { expected, actual }

		differences.push({ label, detail })
	}
}

/** Inserts stylesheet links in DOM order and waits for their imports to finish. */
async function loadStyles(page, paths) {
	await page.evaluate(async (urls) => {
		await Promise.all(
			urls.map(
				(url) =>
					new Promise((resolve, reject) => {
						const link = document.createElement('link')
						link.rel = 'stylesheet'
						link.href = url
						link.onload = resolve
						link.onerror = () => reject(new Error(`Could not load ${url}`))

						document.head.append(link)
					}),
			),
		)
	}, paths)
}

/** Loads whole or selective CSS and records the last frame for each scenario. */
async function run(browser, url, options) {
	const { theme, order, selection, mode, load, width, switchTheme, implicit } = options
	const familiesSlug = order.join('-then-')
	const name = [
		selection,
		mode,
		load,
		theme,
		familiesSlug,
		width,
		switchTheme ? 'switch' : '',
		implicit ? 'implicit' : '',
	]
		.filter(Boolean)
		.join('_')
	const page = await browser.newPage({
		viewport: { width, height: 600 },
		reducedMotion: 'reduce',
	})

	try {
		await page.goto(url)
		await page.evaluate(
			({ html, theme, implicit }) => {
				if (!implicit) document.documentElement.dataset.soTheme = theme
				document.documentElement.dataset.soMotion = 'reduce'
				document.body.innerHTML = html
			},
			{ html: fixture(theme, order.length > 1, implicit), theme, implicit },
		)

		await page.addStyleTag({
			// Compare final CSS values without capturing transitions between stylesheet arrivals.
			content: '* { transition: none !important } .probe-custom { border-radius: 44px }',
		})
		if (mode === 'tailwind') await page.addStyleTag({ content: tailwindCss })
		if (mode === 'extension-first') await page.addStyleTag({ content: extensionCss })

		const paths = order.flatMap((family) =>
			selection === 'full'
				? [entry(family, 'full')]
				: ['button', 'select'].map((component) => entry(family, component)),
		)

		if (load === 'lazy') {
			await loadStyles(page, paths.slice(0, 1))
			await page.evaluate(() => new Promise(requestAnimationFrame))

			for (const path of paths.slice(1)) await loadStyles(page, [path])
		} else {
			await loadStyles(page, paths)
		}

		if (mode === 'extension-last') await page.addStyleTag({ content: extensionCss })
		if (mode !== 'tailwind') await page.addStyleTag({ content: utilityCss })

		if (switchTheme) {
			const other = otherTheme(theme)
			await page.evaluate(
				({ other, theme }) => {
					document.documentElement.dataset.soTheme = other

					for (const element of document.querySelectorAll('[data-theme-probe]')) {
						element.dataset.soTheme =
							element.dataset.themeProbe === 'main' ? other : theme
					}
				},
				{ other, theme },
			)
		}

		await page.mouse.move(width - 1, 599)
		const snapshot = await measure(page)
		results[name] = snapshot

		if (width === 390 && mode === 'plain' && selection === 'full' && load === 'eager') {
			await page.screenshot({ path: join(output, `${name}.png`), animations: 'disabled' })
		}

		return snapshot
	} finally {
		await page.close()
	}
}

function checkCascade(label, snapshot, mode) {
	check(`${label}/utilities`, snapshot.utility.radius, '33px')
	check(`${label}/custom`, snapshot.custom.radius, '44px')
	if (mode.startsWith('extension')) check(`${label}/extension`, snapshot.extension.radius, '22px')
}

async function matrix(browser, url) {
	for (const selection of ['full', 'selective']) {
		if (values.baseline && selection === 'selective') continue

		for (const mode of ['plain', 'tailwind', 'extension-first', 'extension-last']) {
			for (const width of [390, 1500]) {
				const standalone = {}

				for (const theme of themes) {
					const options = {
						theme,
						order: [familyOf(theme)],
						selection,
						mode,
						load: 'eager',
						width,
					}
					standalone[theme] = await run(browser, url, options)
					// Matching snapshots can still be wrong if both lost their theme tokens.
					check(
						`standalone/${selection}/${mode}/${width}/${theme}/text-token`,
						Boolean(standalone[theme].plain.textToken),
						true,
					)
					checkCascade(
						`standalone/${selection}/${mode}/${width}/${theme}`,
						standalone[theme],
						mode,
					)
				}

				if (mode === 'plain' && width === 390) {
					const options = {
						theme: 'oren',
						order: ['oren'],
						selection,
						mode,
						load: 'eager',
						width,
						implicit: true,
					}
					const snapshot = await run(browser, url, options)

					check(`${selection}/implicit/oren`, snapshot.plain, standalone.oren.plain)
				}

				for (const theme of themes) {
					const other = otherTheme(theme)

					for (const order of [families, families.toReversed()]) {
						for (const load of ['eager', 'lazy']) {
							const label = [selection, mode, width, theme, ...order, load].join('/')
							const options = { theme, order, selection, mode, load, width }
							const snapshot = await run(browser, url, options)

							for (const id of ['plain', 'root', 'local-panel', 'portal']) {
								check(`${label}/${id}`, snapshot[id], standalone[theme][id])
							}

							check(`${label}/nested`, snapshot.nested, standalone[theme].plain)
							check(
								`${label}/page-button`,
								snapshot['page-button'],
								standalone[theme]['page-button'],
							)
							check(`${label}/other`, snapshot.other, standalone[other].plain)
							check(
								`${label}/opposite-scheme`,
								snapshot['opposite-scheme'],
								standalone[otherScheme(other)].plain,
							)
							check(`${label}/sibling`, snapshot.sibling, standalone[other].plain)
							checkCascade(label, snapshot, mode)
						}
					}

					if (mode === 'plain' && width === 390) {
						const options = {
							theme,
							order: families,
							selection,
							mode,
							load: 'eager',
							width,
							switchTheme: true,
						}
						const snapshot = await run(browser, url, options)

						check(
							`${selection}/switch/${theme}`,
							snapshot.plain,
							standalone[other].plain,
						)
					}
				}
			}
		}
	}
}

await mkdir(output, { recursive: true })
const { server, url } = await serveCss()
let browser

try {
	const channel = process.env.SO_THEME_CHROMIUM_CHANNEL
	browser = await browserType.launch(browserType === chromium && channel ? { channel } : {})

	await matrix(browser, url)

	const versions = Object.fromEntries(
		await Promise.all(
			families.map(async (family) => {
				const json = await readFile(join(packageDirs[family], 'package.json'), 'utf8')

				return [family, JSON.parse(json).version]
			}),
		),
	)
	const report = {
		versions,
		browser: browser.version(),
		baseline: values.baseline,
		differences,
		results,
	}
	const path = join(output, 'results.json')

	await writeFile(path, JSON.stringify(report, null, 2) + '\n')
	console.log(
		`${Object.keys(results).length} scenarios, ${differences.length} differences. See ${path}`,
	)

	if (!values.baseline && differences.length) {
		console.error(JSON.stringify(differences.slice(0, 5), null, 2))
		process.exitCode = 1
	}
} finally {
	await browser?.close()
	await new Promise((resolve, reject) =>
		server.close((error) => (error ? reject(error) : resolve())),
	)
}
