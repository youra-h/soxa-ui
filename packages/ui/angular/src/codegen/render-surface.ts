import { ComponentViewDescriptor, type IComponentDescriptor } from '@soxa-ui/setup'
import type { TTemplateRef } from '../adapter/runtime/component.base'
import { surfaceOf } from './surface'

/** The descriptors and template features of an authored Angular component. */
export type TAngularSurfaceOptions = {
	/** Kebab-case name used to form the TypeScript class and constant names. */
	readonly name: string

	/** The component descriptor and optional collection descriptors. */
	readonly descriptor: IComponentDescriptor
	readonly facade?: IComponentDescriptor
	readonly ownerFacade?: IComponentDescriptor

	/** The module exporting the supplied descriptor factories under the same field names. */
	readonly manifestImport: string

	/** Include queries for these template refs. */
	readonly refs?: readonly TTemplateRef[]

	/** Include a content query if the component reads slot templates. Defaults to false. */
	readonly slots?: boolean
}

type TSurfaceSourceOptions = {
	readonly runtimeImport: string
	readonly booleanImport?: string
	readonly viewImport?: string
	readonly extraImports?: readonly string[]
	readonly methods?: readonly string[]

	/** Keep existing built-in input and model declaration types. */
	readonly componentPropTypes?: boolean
}

const PUBLIC_SOURCE = { runtimeImport: '@soxa-ui/angular/authoring' } as const

/** Shared output names in Angular's exported spelling, including model updates. */
export function viewOutputNames(): string[] {
	const view = surfaceOf(ComponentViewDescriptor())

	return [...view.outputs, ...view.models].map(([output]) => output)
}

/**
 * Generates the abstract directive an authored component extends. The emitted
 * TypeScript uses static Angular metadata, so application and library builds can
 * compile it ahead of time. The caller chooses where to write and format it.
 */
export function generateAngularSurface(options: TAngularSurfaceOptions): string {
	return renderSurface(options, PUBLIC_SOURCE)
}

/** The name the generated file imports a descriptor under. */
type TSource = 'descriptor' | 'facade' | 'ownerFacade'

type TInput = readonly [input: string, boolean: boolean, source: TSource]
type TOutput = readonly [output: string, event: string, source: TSource]

/** In order, without repeats: the first occurrence wins. */
function unique<T>(values: readonly T[], key: (value: T) => string): T[] {
	const seen = new Set<string>()

	return values.filter((value) => {
		const name = key(value)

		if (seen.has(name)) return false

		seen.add(name)

		return true
	})
}

/** Renders the shared surface with the source imports supplied by its caller. */
export function renderSurface(
	{
		name,
		descriptor,
		facade,
		ownerFacade,
		manifestImport,
		refs: templateRefs = [],
		slots = false,
	}: TAngularSurfaceOptions,
	{
		runtimeImport,
		booleanImport,
		viewImport,
		extraImports = [],
		methods = [],
		componentPropTypes = false,
	}: TSurfaceSourceOptions,
): string {
	if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name)) {
		throw new TypeError('[soxa] Expected a kebab-case name for the Angular surface.')
	}

	const refs = unique(templateRefs, (ref) => ref)
	const viewOutputs = viewOutputNames()
	const descriptors: readonly (readonly [TSource, IComponentDescriptor])[] = [
		['descriptor', descriptor],
		...(facade ? [['facade', facade] as const] : []),
		...(ownerFacade ? [['ownerFacade', ownerFacade] as const] : []),
	]
	const sources = descriptors.map(
		([source, descriptor]) => [source, surfaceOf(descriptor)] as const,
	)

	// An input is boolean when it is boolean at the descriptor it comes from
	const inputs = unique<TInput>(
		sources.flatMap(([source, surface]) =>
			surface.inputs.map(([input, boolean]): TInput => [input, boolean, source]),
		),
		([input]) => input,
	)
	const models = unique<TOutput>(
		sources.flatMap(([source, surface]) =>
			surface.models.map(([output, prop]): TOutput => [output, prop, source]),
		),
		([output]) => output,
	)
	const outputs = unique<TOutput>(
		sources.flatMap(([source, surface]) =>
			surface.outputs.map(([output, event]): TOutput => [output, event, source]),
		),
		([output]) => output,
	)
	// A visual surface: it has every shared output, so it extends `TViewSurface`
	// and declares only its own; the rule, not a list of names
	const outputNames = [...outputs, ...models].map(([output]) => output)
	const visual = viewOutputs.every((shared) => outputNames.includes(shared))
	const forms = models.some(([output, prop]) => output === 'valueChange' && prop === 'value')
	const declaredOutputs = visual
		? outputNames.filter((output) => !viewOutputs.includes(output))
		: outputNames
	const hasBooleans = inputs.some(([, boolean]) => boolean)
	const constName = name.replace(/(^\w|-\w)/g, (part) => part.replace('-', '').toUpperCase())
	const baseParams = [
		'TInstance',
		facade ? 'DescriptorInstance<typeof facade>' : 'unknown',
		// State holds plugin inputs too: the exchange keeps an input with a
		// trigger there, as an instance property (`id` of `TIdPlugin`)
		'DescriptorPluginProps<typeof descriptor> & DescriptorPluginOutputs<typeof descriptor>',
		...(ownerFacade ? ['DescriptorInstance<typeof ownerFacade>'] : []),
	].join(', ')
	const declaredInputs = inputs.map(([input, boolean]) =>
		boolean
			? `{ name: ${JSON.stringify(input)}, transform: booleanInput }`
			: JSON.stringify(input),
	)
	const angularImports = [
		'Directive',
		...(refs.length ? ['ElementRef', 'viewChild'] : []),
		...(slots ? ['contentChildren'] : []),
	]
	const runtimeImports = [
		...(slots ? ['SlotDirective'] : []),
		...(forms ? ['ValueAccessorDirective'] : []),
		...(hasBooleans && !booleanImport ? ['booleanInput'] : []),
		...(visual && !viewImport ? ['TViewSurface'] : []),
		...(visual ? [] : ['TComponentBase']),
		...(inputs.length ? ['type TInputValue'] : []),
		...(outputs.length ? ['type TOutputEmitter'] : []),
		...(models.length ? ['type TModelEmitter'] : []),
		'type TRootSpec',
		'type TSetup',
		...(refs.length ? ['type TTemplateRef'] : []),
	]

	const facadeSources = sources
		.filter(([source]) => source !== 'descriptor')
		.map(([source]) => source)
	const usesPropSource =
		!componentPropTypes &&
		[...inputs, ...models].some(([, , source]) => source !== 'descriptor')

	function propSource(source: TSource, name: string): string {
		if (componentPropTypes || source === 'descriptor') return 'typeof descriptor'

		return `TPropSource<typeof ${source}, ${JSON.stringify(name)}>`
	}

	return [
		'// Auto-generated by @soxa-ui/angular codegen. DO NOT EDIT.',
		`import { ${angularImports.join(', ')} } from '@angular/core'`,
		`import type { IEntity } from '@soxa-ui/core'`,
		...extraImports,
		`import type { ${usesPropSource ? 'DescriptorComponentProps, ' : ''}${facade || ownerFacade ? 'DescriptorInstance, ' : ''}DescriptorPluginOutputs, DescriptorPluginProps } from '@soxa-ui/setup'`,
		`import { ${runtimeImports.join(', ')} } from ${JSON.stringify(runtimeImport)}`,
		...(hasBooleans && booleanImport
			? [`import { booleanInput } from ${JSON.stringify(booleanImport)}`]
			: []),
		...(visual && viewImport
			? [`import { TViewSurface } from ${JSON.stringify(viewImport)}`]
			: []),
		`import type { ${sources.map(([source]) => source).join(', ')} } from ${JSON.stringify(manifestImport)}`,
		'',
		// Generic facades can supply the runtime metadata while the component carries the concrete prop types.
		...(usesPropSource
			? [
					`type TPropSource<TFacade extends ${facadeSources.map((source) => `typeof ${source}`).join(' | ')}, TName extends PropertyKey> = TName extends keyof DescriptorComponentProps<typeof descriptor> ? typeof descriptor : TFacade`,
					'',
				]
			: []),
		`export const ${constName}InputNames = ${JSON.stringify(inputs.map(([input]) => input))} as const`,
		`export const ${constName}OutputNames = ${JSON.stringify(declaredOutputs)} as const`,
		'',
		`@Directive({ inputs: [${declaredInputs.join(', ')}], outputs: [...${constName}OutputNames]${forms ? ', hostDirectives: [ValueAccessorDirective]' : ''} })`,
		`export abstract class T${constName}Surface<TInstance extends IEntity> extends ${visual ? 'TViewSurface' : 'TComponentBase'}<${baseParams}> {`,
		`constructor(setup: TSetup<${baseParams}>, spec?: TRootSpec) {`,
		`super(${constName}InputNames, ${constName}OutputNames, setup, spec)`,
		'}',
		// A signal query is a field: in a method the compiler fails AOT (NG8110).
		// `read` is set, otherwise `nativeElement` would be `any`
		...refs.map(
			(ref) =>
				`private readonly _${ref}Ref = viewChild<unknown, ElementRef<Element>>(${JSON.stringify(ref)}, { read: ElementRef })`,
		),
		...(refs.length
			? [
					'protected override templateNode(ref: TTemplateRef): Element | null {',
					...refs.map(
						(ref) =>
							`if (ref === ${JSON.stringify(ref)}) return this._${ref}Ref()?.nativeElement ?? null`,
					),
					'return null',
					'}',
				]
			: []),
		// A content query is a field as well; only where the component reads slots
		...(slots
			? [
					'private readonly _slots = contentChildren(SlotDirective)',
					'protected override slotTemplates(): readonly SlotDirective[] {',
					'return this._slots()',
					'}',
				]
			: []),
		...methods,
		...inputs.map(
			([input, , source]) =>
				`declare ${input}: TInputValue<${propSource(source, input)}, ${JSON.stringify(input)}>`,
		),
		// The type of every output for the strict template, the shared ones too;
		// its getter is the base's
		...outputs.map(
			([output, event, source]) =>
				`declare readonly ${output}: TOutputEmitter<typeof ${source}, ${JSON.stringify(event)}>`,
		),
		...models.map(
			([output, prop, source]) =>
				`declare readonly ${output}: TModelEmitter<${propSource(source, prop)}, ${JSON.stringify(prop)}>`,
		),
		'}',
		'',
	].join('\n')
}
