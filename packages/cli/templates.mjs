import { readFile } from 'node:fs/promises'
import catalog from './catalog.json' with { type: 'json' }

export { catalog }

const filenames = {
	vue: '{name}.ts',
	react: '{name}.ts',
	angular: '{file}.component.ts',
	solid: '{name}.ts',
	svelte: '{name}.ts',
	webc: '{file}.ts',
}
const adapterSuffixes = { angular: 'Component', webc: 'Element' }
export const frameworks = Object.keys(filenames)

const customTemplates = {
	button: {
		vue: '{name}.vue',
		react: '{name}.tsx',
		solid: '{name}.tsx',
		svelte: '{name}.svelte',
		angular: filenames.angular,
		webc: filenames.webc,
	},
	'check-box': { vue: '{name}.vue' },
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

export async function renderComponent(id, framework, { componentPrefix, importPrefix }) {
	const component = catalog[id]
	const surface = component.frameworks[framework]
	const base = id === 'check-box' ? 'Checkbox' : component.name
	const componentName = componentPrefix + base
	const names = {
		name: componentName,
		file: kebabCase(componentName),
		selector: kebabCase((componentPrefix || 'App') + base),
		import: importPrefix + base,
		label: importPrefix + 'Label',
	}

	const custom = Object.hasOwn(customTemplates, id) ? customTemplates[id][framework] : undefined
	if (custom) {
		const file = id === 'check-box' ? 'checkbox' : id
		const url = new URL(`./templates/${framework}/${file}.template`, import.meta.url)
		return {
			filename: render(custom, names),
			contents: render(await readFile(url, 'utf8'), names),
		}
	}

	const suffix = surface.exportName.endsWith('Directive')
		? 'Directive'
		: (adapterSuffixes[framework] ?? '')
	const filename = render(filenames[framework], names)
	const contents = [
		`import { ${surface.exportName} as ${names.import} } from '@soxa-ui/${framework}${surface.subpath ?? ''}'`,
		'',
		...(surface.selector ? [`// Adapter selector: ${surface.selector}`] : []),
		`export { ${names.import} as ${componentName}${suffix} }`,
		'',
	].join('\n')
	return { filename, contents }
}
