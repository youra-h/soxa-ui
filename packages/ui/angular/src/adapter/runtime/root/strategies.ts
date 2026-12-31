/**
 * Root strategies (`TRootSpec`) determine how to use the host element and where
 * to find the root. The base calls them in its constructor because effects,
 * `inject` and `HostAttributeToken` need the component's injection context.
 */

import { computed, signal, type Signal } from '@angular/core'
import { applyStyles, TElementAttributes, type TRootStyles } from '../root-attributes'
import { teleportRoot } from '../teleport'
import { clearInputAttributes, forwardRegistry, forwardTo, hostElement } from './host-element'
import {
	NO_APPLIED_STYLES,
	NO_STATE,
	hideCompanion,
	onNode,
	paintRoot,
	pluginLayer,
	type TStateRead,
	type TNode,
} from './paint'
import type { TRootHost, TRootPaint, TRootSpec, TRootTeleport } from './spec'

/** What a strategy needs from the base. The signals are read lazily, after the constructor. */
export type TRootContext = {
	/** `ctrl` and the input names. */
	readonly own: readonly string[]
	/** State of the component; before the assembly — nothing. */
	readonly state: TStateRead
	/** The outer node of the component is hidden. */
	readonly hidden: Signal<boolean>
	/** Template nodes for `#root`, `#control` and `#companion`. */
	readonly root: TNode
	readonly control: TNode
	readonly companion: TNode
}

/** Root information returned to the base by the selected strategy. */
export type TRoot = {
	/** Host tag passed to core. Template roots use the core default. */
	readonly tag: string | undefined
	/** Root node for plugins and the template. */
	readonly node: TNode
	readonly placed: Signal<boolean>
	/** Whether visibility controls the outer node. */
	readonly hides: boolean
	/** The root style handles hiding in place of the host binding `[style.display]`. */
	readonly hidesRoot: boolean
	readonly shownBy: string | undefined
	/** A root in a layer follows the visibility of its ancestor subtree. */
	readonly layer: boolean
}

const IN_PLACE: Signal<boolean> = signal(true).asReadonly()
const WRAPPED_PAINT: TRootPaint = {}
const BOXLESS: TRootStyles = new Map([['display', 'contents']])

export function createRoot(spec: TRootSpec, ctx: TRootContext): TRoot {
	switch (spec.strategy) {
		case 'host':
			return hostRoot(spec, ctx)
		case 'wrapped':
			return spec.teleport ? layeredRoot(spec.teleport, ctx) : wrappedRoot(spec, ctx)
		case 'view':
			return viewRoot(ctx)
	}
}

/** Uses the consumer's host element as the root. */
function hostRoot(spec: TRootHost, ctx: TRootContext): TRoot {
	const host = hostElement()

	// A host has no outer template node: supply omitted native defaults before painting.
	if (spec.defaults) {
		for (const [name, value] of Object.entries(spec.defaults)) {
			if (!host.hasAttribute(name)) host.setAttribute(name, value)
		}
	}

	// Fail before moving attributes or painting the root if the control lacks a renderer.
	const registry = spec.control ? forwardRegistry(host) : null
	const target = (): Element => host
	const placed = spec.teleport ? teleport(target, spec.teleport, ctx) : IN_PLACE

	clearInputAttributes(host, ctx.own)
	paintRoot(target, spec, spec.teleport ? drawnIn(placed, ctx.state) : ctx.state)

	if (registry) forwardTo(registry, host, ctx.control, ctx.own)

	return {
		tag: host.localName,
		node: target,
		placed,
		hides: spec.hides ?? true,
		hidesRoot: false,
		shownBy: spec.shownBy,
		layer: spec.teleport !== undefined,
	}
}

/** The wrapper (table viewport) keeps class and style. Other attributes go to `#root`. */
function wrappedRoot(spec: Extract<TRootSpec, { strategy: 'wrapped' }>, ctx: TRootContext): TRoot {
	const wrapper = hostElement()
	const registry = forwardRegistry(wrapper)

	clearInputAttributes(wrapper, ctx.own)
	forwardTo(registry, wrapper, ctx.root, ctx.own)
	paintRoot(ctx.root, WRAPPED_PAINT, ctx.state)

	if (spec.wrapperSets) {
		const sets = spec.wrapperSets

		onNode(
			() => wrapper,
			(node) => {
				TElementAttributes.of(node).set({ plugins: pluginLayer(ctx.state(), sets) })
			},
		)
	}

	return {
		tag: undefined,
		node: ctx.root,
		placed: IN_PLACE,
		hides: true,
		hidesRoot: false,
		shownBy: undefined,
		layer: false,
	}
}

/**
 * The wrapped root (toast region) moves to a layer. The wrapper keeps its place
 * without a layout box and forwards all attributes, including class and style, to the root.
 */
function layeredRoot(names: TRootTeleport, ctx: TRootContext): TRoot {
	const wrapper = hostElement()
	const registry = forwardRegistry(wrapper)
	const placed = teleport(ctx.root, names, ctx)

	clearInputAttributes(wrapper, ctx.own)
	forwardTo(registry, wrapper, ctx.root, ctx.own, { boxless: true })
	// Статика потребителя уже снята: поверх своей коробки ничего не осталось
	applyStyles(wrapper, BOXLESS, NO_APPLIED_STYLES)
	paintRoot(ctx.root, WRAPPED_PAINT, drawnIn(placed, ctx.state), ctx.hidden)

	return {
		tag: undefined,
		node: ctx.root,
		placed,
		hides: true,
		hidesRoot: true,
		shownBy: undefined,
		layer: true,
	}
}

/** Корень в шаблоне (`#root`) или его нет вовсе. */
function viewRoot(ctx: TRootContext): TRoot {
	return {
		tag: undefined,
		node: ctx.root,
		placed: IN_PLACE,
		hides: false,
		hidesRoot: false,
		shownBy: undefined,
		layer: false,
	}
}

/** What the base draws on a layer: its state in its place, nothing away from it. */
function drawnIn(placed: Signal<boolean>, state: TStateRead): TStateRead {
	return () => (placed() ? state() : NO_STATE)
}

/** Слой: цель и «на месте» — из состояния по именам выходов, которые назвал компонент. */
function teleport(root: TNode, names: TRootTeleport, ctx: TRootContext): Signal<boolean> {
	const { contained } = names
	const companion = names.companion ? ctx.companion : undefined

	if (companion) hideCompanion(companion, ctx.hidden)

	return teleportRoot(
		root,
		{
			target: computed(() => {
				const value = ctx.state()[names.target]

				return typeof value === 'string' && value !== '' ? value : null
			}),
			contained: computed(() => contained !== undefined && ctx.state()[contained] === true),
		},
		companion,
	)
}
