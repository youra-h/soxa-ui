#!/usr/bin/env node

import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { readConfig, readJson } from './config.mjs'

const catalog = {
	button: {
		name: 'Button',
		templates: {
			vue: '{name}.vue',
			react: '{name}.tsx',
			solid: '{name}.tsx',
			svelte: '{name}.svelte',
			angular: '{file}.component.ts',
			webc: '{file}.ts',
		},
	},
	checkbox: {
		name: 'Checkbox',
		templates: { vue: '{name}.vue' },
	},
}
const frameworks = Object.keys(catalog.button.templates)
const usage = [
	'Usage: soxa add <component> [--framework <framework>]',
	'       soxa --version',
	'',
	'Components: button, checkbox (Vue)',
	`Frameworks: ${frameworks.join(', ')}`,
].join('\n')

async function frameworkFor(option) {
	if (option !== undefined && !frameworks.includes(option)) {
		throw new Error(`Unsupported framework "${option}". Choose from ${frameworks.join(', ')}.`)
	}

	const manifest = await readJson('package.json', null)
	if (!manifest) throw new Error('Run soxa from a project directory containing package.json.')
	const dependencies = {
		...manifest.peerDependencies,
		...manifest.devDependencies,
		...manifest.dependencies,
	}
	const adapters = frameworks.filter((name) => Object.hasOwn(dependencies, `@soxa-ui/${name}`))

	if (option !== undefined) {
		if (adapters.includes(option)) return option
		throw new Error(`Declare @soxa-ui/${option} in this project's package.json first.`)
	}
	if (adapters.length === 1) return adapters[0]
	if (!adapters.length) {
		throw new Error(
			'No Soxa adapter found in package.json. Install @soxa-ui/<framework> first.',
		)
	}
	throw new Error(
		`Found multiple Soxa adapters (${adapters.join(', ')}). Choose one with --framework.`,
	)
}

async function ensureDirectory(parts) {
	let directory = '.'
	for (const part of parts) {
		directory = join(directory, part)
		try {
			await mkdir(directory)
		} catch (error) {
			if (error.code !== 'EEXIST') throw error
		}
		if (!(await lstat(directory)).isDirectory()) {
			throw new Error(`${directory} must be a real directory inside the project.`)
		}
	}
	return directory
}

function kebabCase(name) {
	return name
		.replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
		.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
		.toLowerCase()
}

function render(pattern, names) {
	return pattern.replace(/\{([a-zA-Z]+)\}/g, (match, key) =>
		Object.hasOwn(names, key) ? names[key] : match,
	)
}

async function add(component, option) {
	if (!Object.hasOwn(catalog, component)) {
		throw new Error(
			`Unknown component "${component}". Choose from ${Object.keys(catalog).join(', ')}.`,
		)
	}
	const framework = await frameworkFor(option)
	const { name, templates } = catalog[component]
	if (!Object.hasOwn(templates, framework)) {
		throw new Error(`"${component}" is available for ${Object.keys(templates).join(', ')}.`)
	}

	const { componentPrefix, importPrefix, directoryParts } = await readConfig(framework)
	const componentName = componentPrefix + name
	const names = {
		name: componentName,
		file: kebabCase(componentName),
		selector: kebabCase((componentPrefix || 'App') + name),
		import: importPrefix + name,
		label: importPrefix + 'Label',
	}
	const template = new URL(`./templates/${framework}/${component}.template`, import.meta.url)
	const contents = render(await readFile(template, 'utf8'), names)
	const directory = await ensureDirectory(directoryParts)
	const target = join(directory, render(templates[framework], names))

	try {
		await writeFile(target, contents, { flag: 'wx' })
	} catch (error) {
		if (error.code !== 'EEXIST') throw error
		throw new Error(`${target} already exists. Your file was kept.`)
	}
	console.log(`Added ${target} (${framework}).`)
}

try {
	const { positionals, values } = parseArgs({
		allowPositionals: true,
		options: {
			framework: { type: 'string' },
			help: { type: 'boolean', short: 'h' },
			version: { type: 'boolean', short: 'v' },
		},
	})
	if (values.version) {
		console.log(
			JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8')).version,
		)
	} else if (values.help || positionals.length === 0) {
		console.log(usage)
	} else {
		const [command, component] = positionals
		if (command !== 'add' || positionals.length !== 2) throw new Error(usage)
		await add(component, values.framework)
	}
} catch (error) {
	console.error(error.message)
	process.exitCode = 1
}
