/**
 * Light DOM is distributed on first connection. A template can also accept new direct
 * children into an existing default target without moving the original nodes.
 * Opted-in named template slots can change after distribution.
 * An explicitly assigned slot takes precedence over the slot attribute.
 */

import { DEFAULT_SLOT } from '@soxa-ui/setup'
import type { TSlotTarget, TSlotTargets } from '../template'
import { isContent } from './content'
import { assignSlot, isSlotMark, takeAssignedSlot } from './marks'
import { relocate } from './relocation'
import { TTeleport } from './teleport'

type TPlacedTarget = Exclude<TSlotTarget, { mode: 'sample' }>
type TTemplateTarget = Exclude<TSlotTarget, { mode: 'before' }>

type TTemplateSlots = {
	targets: ReadonlyMap<string, TTemplateTarget>
	parents: ReadonlySet<HTMLElement>
	internal: WeakSet<HTMLTemplateElement>
	dirty: Set<string>
	invalidate: () => void
	observer?: MutationObserver
	needsSync: boolean
}

const templatesOf = new WeakMap<HTMLElement, TLight>()

/**
 * Replaces or clears a named template on an initialized ElementBase host.
 * The name is explicit because a sample or hidden template is detached from the DOM.
 * Calls before initial connection and for unsupported names have no effect.
 *
 * @param host — The element created with ElementBase.
 * @param name — An append or sample slot opted in through bindSlot.
 * @param template — A declaration to place or store. The slot attribute is optional.
 */
export function setSlotTemplate(
	host: HTMLElement,
	name: string,
	template: HTMLTemplateElement | null,
): void {
	templatesOf.get(host)?.setTemplate(name, template)
}

/** У якоря увезённого корня и у спутника слот — корня: в свет они встают вместо него. */
function slotOf(node: ChildNode): string {
	const assigned = takeAssignedSlot(node)

	if (assigned !== undefined) return assigned

	const element = TTeleport.rootAt(node) ?? (node instanceof Element ? node : undefined)

	return element?.getAttribute('slot') ?? DEFAULT_SLOT
}

function groupBySlot(nodes: readonly ChildNode[]): Map<string, ChildNode[]> {
	const groups = new Map<string, ChildNode[]>()

	for (const node of nodes) {
		const name = slotOf(node)
		const group = groups.get(name)

		if (group) {
			group.push(node)
		} else {
			groups.set(name, [node])
		}
	}

	return groups
}

/** Только свои ключи: `slot="toString"` не найдёт метод объекта. */
function targetOf(targets: TSlotTargets, name: string): TSlotTarget | undefined {
	return Object.hasOwn(targets, name) ? targets[name] : undefined
}

function place(node: ChildNode, target: TPlacedTarget, before: ChildNode | null = null): void {
	if (target.slot !== undefined) assignSlot(node, target.slot)

	if (target.mode === 'append') {
		target.node.insertBefore(node, before)
	} else {
		target.node.parentNode?.insertBefore(node, target.node)
	}
}

/** Копия узла образца: у `<template>` — его содержимого; без `slot` — место назначает шаблон. */
function copyOf(node: ChildNode, owner: Document): Node {
	if (node instanceof HTMLTemplateElement) return owner.importNode(node.content, true)

	const copy = node.cloneNode(true)

	if (copy instanceof Element) copy.removeAttribute('slot')

	return copy
}

export class TLight {
	private static readonly _late = new WeakMap<
		HTMLElement,
		Extract<TSlotTarget, { mode: 'append' }>
	>()

	/** Project a new direct child before it joins the collection. Existing light stays in place. */
	static project(node: HTMLElement): void {
		const host = node.parentElement
		const target = host && TLight._late.get(host)

		if (!target || node.slot || !target.acceptsLate?.(node)) return

		relocate([node], () => place(node, target))
	}

	/** Заданные слоты; `null` — структура ещё не построена. */
	private _slots: Map<string, ChildNode[]> | null = null
	private _targets: TSlotTargets = {}
	/** Слоты, которые привязка сняла: их содержимое вне документа. */
	private readonly _hidden = new Set<string>()
	private _content: HTMLElement
	private _templates?: TTemplateSlots

	constructor(private readonly _host: HTMLElement) {
		this._content = _host
	}

	get built(): boolean {
		return this._slots !== null
	}

	/** Узел слота по умолчанию; его нет (ProgressSpinner) — сам элемент. */
	get content(): HTMLElement {
		return this._content
	}

	has(name: string): boolean {
		return this._slots?.has(name) ?? false
	}

	/** Свет по слотам — до построения шаблона: обёртку слота он строит, только когда она нужна. */
	gather(): ReadonlyMap<string, ChildNode[]> {
		const groups = groupBySlot(Array.from(this._host.childNodes))
		const slots = new Map<string, ChildNode[]>()

		// Слот с меткой владельца задан и пустым
		for (const [name, nodes] of groups) {
			if (nodes.some((node) => isContent(node) || isSlotMark(node))) slots.set(name, nodes)
		}

		this._slots = slots

		return groups
	}

	/** По точкам в порядке их объявления; образец уходит из документа, лишнее снимается. */
	distribute(groups: ReadonlyMap<string, ChildNode[]>, targets: TSlotTargets): void {
		const fallback = targetOf(targets, DEFAULT_SLOT)

		this._content = fallback?.mode === 'append' ? fallback.node : this._host
		this._targets = targets

		if (fallback?.mode === 'append' && fallback.acceptsLate && fallback.node !== this._host)
			TLight._late.set(this._host, fallback)

		for (const [name, target] of Object.entries(targets)) {
			const nodes = this._slots?.get(name)

			if (!nodes) continue

			if (target.mode === 'sample') {
				for (const node of nodes) node.remove()

				continue
			}

			relocate(nodes, () => {
				for (const node of nodes) place(node, target)
			})
		}

		for (const [name, nodes] of groups) {
			if (this._slots?.has(name) && targetOf(targets, name)) continue

			for (const node of nodes) node.remove()
		}
	}

	/** Opts in only named slots with a stable location or a detached sample. */
	trackTemplates(names: ReadonlySet<string>, invalidate: () => void): void {
		const targets = new Map<string, TTemplateTarget>()

		for (const name of names) {
			const target = targetOf(this._targets, name)

			if (name !== DEFAULT_SLOT && target && target.mode !== 'before') {
				targets.set(name, target)
			}
		}

		if (!targets.size) return

		const parents = new Set([this._host])

		for (const target of targets.values()) {
			if (target.mode === 'append') parents.add(target.node)
		}

		this._templates = {
			targets,
			parents,
			internal: new WeakSet(),
			dirty: new Set(),
			invalidate,
			needsSync: false,
		}
		templatesOf.set(this._host, this)

		const registered = this._registeredTemplates(targets)

		for (const parent of parents) {
			for (const node of parent.children) {
				if (node instanceof HTMLTemplateElement && !registered.has(node)) {
					this._templates.internal.add(node)
				}
			}
		}
	}

	/** Watches only direct children of the host and the declared append targets. */
	connectTemplates(): void {
		const slots = this._templates

		if (!slots || slots.observer) return

		const observer = new MutationObserver((records) => {
			this._onTemplateMutations(records, slots)
		})

		for (const parent of slots.parents) observer.observe(parent, { childList: true })

		slots.observer = observer
		slots.needsSync = true
	}

	/** Reconnection reads the DOM again before the next paint. */
	disconnectTemplates(): void {
		const slots = this._templates

		if (!slots?.observer) return

		slots.observer.disconnect()
		slots.observer = undefined
	}

	/** Incorporates native edits before painting and returns the names that changed. */
	flushTemplates(): ReadonlySet<string> | undefined {
		const slots = this._templates

		if (!slots) return

		this._syncIfNeeded(slots)

		if (!slots.dirty.size) return

		const changed = new Set(slots.dirty)
		slots.dirty.clear()

		return changed
	}

	/** A template rendered by a binding belongs to the structure, not the consumer light. */
	finishTemplatePaint(): void {
		const slots = this._templates
		const records = slots?.observer?.takeRecords()

		if (!slots || !records || !this._hasTemplateMutation(records, slots)) return

		const registered = this._registeredTemplates(slots.targets)

		for (const record of records) {
			for (const node of record.addedNodes) {
				if (node instanceof HTMLTemplateElement && !registered.has(node)) {
					slots.internal.add(node)
				}
			}
		}

		this._onTemplateMutations(records, slots)
	}

	/** Sets the registration immediately and defers template bindings to the paint. */
	setTemplate(name: string, template: HTMLTemplateElement | null): void {
		const slots = this._templates
		const target = slots?.targets.get(name)

		if (!slots || !target) return

		// Respect DOM edits already made in this turn, before applying the explicit operation.
		this._syncIfNeeded(slots)
		if (template) slots.internal.delete(template)

		this._replaceTemplateNodes(slots, name, target, template ? [template] : [])

		slots.observer?.takeRecords()

		if (slots.dirty.size) slots.invalidate()
	}

	private _onTemplateMutations(records: readonly MutationRecord[], slots: TTemplateSlots): void {
		if (!this._hasTemplateMutation(records, slots)) return

		slots.needsSync = true
		slots.invalidate()
	}

	private _syncIfNeeded(slots: TTemplateSlots): void {
		const records = slots.observer?.takeRecords()

		if (!records || slots.needsSync || this._hasTemplateMutation(records, slots)) {
			this._syncTemplates(slots)
			slots.needsSync = false
		}
	}

	private _registeredTemplates(
		targets: ReadonlyMap<string, TTemplateTarget>,
	): Set<HTMLTemplateElement> {
		const registered = new Set<HTMLTemplateElement>()

		for (const name of targets.keys()) {
			for (const node of this._slots?.get(name) ?? []) {
				if (node instanceof HTMLTemplateElement) registered.add(node)
			}
		}

		return registered
	}

	private _hasTemplateMutation(
		records: readonly MutationRecord[],
		slots: TTemplateSlots,
	): boolean {
		const isTemplate = (node: Node) =>
			node instanceof HTMLTemplateElement && !slots.internal.has(node)

		return records.some(
			(record) =>
				Array.from(record.addedNodes).some(isTemplate) ||
				Array.from(record.removedNodes).some(isTemplate),
		)
	}

	private _syncTemplates(slots: TTemplateSlots): void {
		const registered = this._registeredTemplates(slots.targets)
		const incoming = new Map<string, HTMLTemplateElement[]>()

		for (const parent of slots.parents) {
			for (const node of parent.children) {
				if (
					!(node instanceof HTMLTemplateElement) ||
					slots.internal.has(node) ||
					registered.has(node)
				)
					continue

				const name = node.slot
				const target = slots.targets.get(name)

				if (
					!target ||
					(parent !== this._host && (target.mode !== 'append' || parent !== target.node))
				) {
					continue
				}

				const declarations = incoming.get(name)

				if (declarations) declarations.push(node)
				else incoming.set(name, [node])
			}
		}

		for (const [name, target] of slots.targets) {
			const next = incoming.get(name)

			if (next) {
				this._replaceTemplateNodes(slots, name, target, next)
				continue
			}

			const nodes = this._slots?.get(name)

			if (!nodes) continue

			if (target.mode === 'sample' || this._hidden.has(name)) {
				// Reattaching the existing declaration does not change the sample or hidden slot.
				for (const node of nodes) {
					if (node.parentNode === this._host) node.remove()
				}

				continue
			}

			const returned = nodes.filter(
				(node) =>
					node instanceof HTMLTemplateElement &&
					node.parentNode === this._host &&
					node.parentNode !== target.node,
			)

			if (returned.length) this._appendTemplates(name, returned, target)

			const remaining = nodes.filter(
				(node) => !(node instanceof HTMLTemplateElement) || node.parentNode === target.node,
			)
			this._replaceTemplateNodes(slots, name, target, remaining)
		}

		// Projection may move declarations inside the observed DOM.
		slots.observer?.takeRecords()
	}

	private _replaceTemplateNodes(
		slots: TTemplateSlots,
		name: string,
		target: TTemplateTarget,
		next: ChildNode[],
	): void {
		const current = this._slots?.get(name) ?? []

		if (
			current.length === next.length &&
			current.every((node, index) => node === next[index])
		) {
			return
		}

		for (const node of current) {
			if (next.includes(node)) continue

			// A consumer can move a declaration out for use in another component.
			if (
				node.parentNode === this._host ||
				(target.mode === 'append' && node.parentNode === target.node)
			) {
				node.remove()
			}
		}

		if (next.length) this._slots?.set(name, next)
		else this._slots?.delete(name)

		if (target.mode === 'sample' || this._hidden.has(name)) {
			for (const node of next) node.remove()
		} else {
			const pending = next.filter(
				(node) =>
					node.parentNode !== target.node ||
					(node instanceof HTMLTemplateElement && !current.includes(node)),
			)

			if (pending.length) this._appendTemplates(name, pending, target)
		}

		slots.dirty.add(name)
	}

	/** A shared append target keeps the template's slot order on late insertion. */
	private _appendTemplates(
		name: string,
		nodes: readonly ChildNode[],
		target: Extract<TTemplateTarget, { mode: 'append' }>,
	): void {
		let after = false
		let before: ChildNode | undefined

		for (const [otherName, otherTarget] of Object.entries(this._targets)) {
			if (otherName === name) {
				after = true
				continue
			}

			if (!after || otherTarget.mode !== 'append' || otherTarget.node !== target.node)
				continue

			before = this._slots?.get(otherName)?.find((node) => node.parentNode === target.node)

			if (before) break
		}

		relocate(nodes, () => {
			for (const node of nodes) place(node, target, before)
		})
	}

	/** Слот, который выводит привязка (`showSlot`): снятое уходит из документа. */
	show(name: string, shown: boolean): void {
		const nodes = this._slots?.get(name)
		const target = targetOf(this._targets, name)

		if (!nodes || !target || target.mode === 'sample' || this._hidden.has(name) !== shown) {
			return
		}

		if (shown) {
			this._hidden.delete(name)

			if (target.mode === 'append' && this._templates?.targets.has(name)) {
				this._appendTemplates(name, nodes, target)
			} else {
				relocate(nodes, () => {
					for (const node of nodes) place(node, target)
				})
			}
		} else {
			this._hidden.add(name)

			for (const node of nodes) node.remove()
		}
	}

	/** Узлы слота в его точке — копией списка; образец — пусто. */
	slotted(name: string): readonly ChildNode[] {
		const nodes = this._slots?.get(name)
		const target = targetOf(this._targets, name)

		if (!nodes || !target || target.mode === 'sample') return []

		return [...nodes]
	}

	/** Новая копия образца на каждый вызов. */
	sample(name: string): DocumentFragment | null {
		const nodes = this._slots?.get(name)

		if (!nodes || targetOf(this._targets, name)?.mode !== 'sample') return null

		const owner = this._host.ownerDocument
		const copy = owner.createDocumentFragment()

		for (const node of nodes) copy.append(copyOf(node, owner))

		return copy
	}
}
