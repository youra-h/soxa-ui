import { readFile } from 'node:fs/promises'
import catalog from './catalog.json' with { type: 'json' }

export { catalog }

const svelteWithoutRef = new Set(['drag-and-drop', 'locale-provider', 'virtual'])

const filenames = {
	vue: '{name}.vue',
	react: '{name}.tsx',
	angular: '{file}.component.ts',
	solid: '{name}.tsx',
	svelte: '{name}.svelte',
	webc: '{file}.ts',
}
export const frameworks = Object.keys(filenames)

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
		selector: kebabCase((componentPrefix || 'App') + base + 'Template'),
		import: importPrefix + base,
		label: importPrefix + 'Label',
		exportName: surface.exportName,
		module: `@soxa-ui/${framework}${surface.subpath ?? ''}`,
	}

	if (framework === 'angular') {
		const selector = /^([\w-]+)?(\[[\w-]+\])?$/.exec(surface.selector.split(',')[0].trim())
		if (!selector)
			throw new Error(`Unsupported Angular selector for ${id}: ${surface.selector}`)
		const locale = id === 'locale-provider'
		const tag = selector[1] ?? (id === 'virtual' || locale ? 'ng-container' : 'div')
		const attribute = selector[2] ? ' ' + selector[2].slice(1, -1) : ''
		const binding = locale ? ' [locale]="locale()"' : ''
		const type = tag === 'button' ? ' type="button"' : ''
		names.suffix = surface.exportName.endsWith('Directive') ? 'Directive' : 'Component'
		names.markup = /^(input|img|br|hr)$/.test(tag)
			? `<${tag}${attribute}${type} />`
			: `<${tag}${attribute}${type}${binding}><ng-content /></${tag}>`
		names.inputsImport = locale ? ', input' : ''
		names.inputs = locale
			? `{\n\treadonly locale = input.required<InstanceType<typeof ${names.import}>['locale']>()\n}`
			: '{}'
	}
	if (framework === 'webc') {
		const selector = /^([\w-]+)(?:\[is="([\w-]+)"\])?$/.exec(surface.selector)
		if (!selector)
			throw new Error(`Unsupported Web Components selector for ${id}: ${surface.selector}`)
		names.create = selector[2]
			? `document.createElement('${selector[1]}', { is: '${selector[2]}' })`
			: `document.createElement('${selector[1]}')`
		names.elementTypeImport = surface.typeName ? `, type ${surface.typeName}` : ''
		names.elementType = surface.typeName ?? `InstanceType<typeof ${names.import}>`
	}

	const template =
		framework === 'vue'
			? ({ 'check-box': 'checkbox', 'locale-provider': 'locale-provider' }[id] ?? 'component')
			: framework === 'svelte' && svelteWithoutRef.has(id)
				? 'without-ref'
				: 'component'
	const url = new URL(`./templates/${framework}/${template}.template`, import.meta.url)
	const filename =
		framework === 'angular' && names.suffix === 'Directive'
			? '{file}.directive.ts'
			: filenames[framework]

	return {
		filename: render(filename, names),
		contents: render(await readFile(url, 'utf8'), names),
	}
}
