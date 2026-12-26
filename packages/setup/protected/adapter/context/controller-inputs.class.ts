/**
 * Project initial controller inputs for one render attempt and apply them once on acceptance.
 */

import type { TPluginMount } from '@soxa-ui/plugins'
import type { IComponentDescriptor, TPropSpec } from '../../define'
import { initialWrites } from '../exchange/input-port.class'
import type { TLine } from '../exchange/line.class'
import type { TMember } from '../exchange/member.class'
import { TRouting } from '../exchange/routing.class'
import type { IFirstRead } from '../exchange/types'
import { sameValue } from '../exchange/value'
import type { TSurface } from '../surface'

function record(value: unknown): value is Record<string, unknown> {
	return (
		typeof value === 'object' &&
		value !== null &&
		Object.getPrototypeOf(value) === Object.prototype
	)
}

/** Preserve custom attributes and collection state absent from getProps(). */
function project(name: string, live: unknown, before: unknown, after: unknown): unknown {
	// Apply only the model's modifier changes. Keep application classes in their original order.
	if (
		name === 'classes' &&
		Array.isArray(live) &&
		Array.isArray(before) &&
		Array.isArray(after)
	) {
		const next: unknown[] = live.filter(
			(item: unknown) => !before.includes(item) || after.includes(item),
		)

		for (const item of after) {
			if (!before.includes(item) && !next.includes(item)) next.push(item)
		}

		return Object.freeze(next)
	}

	if (record(before) && record(after) && record(live)) {
		const next = { ...live }

		for (const key of Object.keys(before)) {
			if (!Object.hasOwn(after, key)) delete next[key]
		}

		for (const [key, value] of Object.entries(after)) {
			if (!Object.is(value, before[key])) next[key] = value
		}

		return Object.freeze(next)
	}

	return after
}

/**
 * One assembly's initial controller writes and their effect on readable properties.
 *
 * Only adapters with a replayable model constructor opt in. The private model
 * has no bundle or consumer handlers. The real setter can still veto or amend
 * a value at acceptance, so the exchange reads the controller again afterwards.
 */
export class TControllerInputs implements IFirstRead {
	private readonly _writes: Map<TLine, unknown>
	private readonly _values = new Map<TPropSpec, unknown>()
	private _refresh?: () => void

	constructor(
		private readonly _mount: TPluginMount,
		descriptor: IComponentDescriptor,
		member: TMember,
		surface: TSurface,
		props: object,
	) {
		this._writes = initialWrites(member, surface, props)

		if (!this._writes.size) return

		const owner = member.owner
		const model = new descriptor.ctor(_mount.patches.props, {})

		const { readable } = TRouting.of(surface, [member])
		const before = readable.map((line) => line.spec.read(model))

		for (const [line, value] of this._writes) line.spec.assign(model, value)

		// Name plugins need the projected inputs before they create their own attribute patches.
		_mount.patch(
			'props',
			Object.fromEntries(
				Array.from(this._writes.keys(), ({ spec }) => [spec.name.name, spec.read(model)]),
			),
		)

		for (const [index, line] of readable.entries()) {
			const after = line.spec.read(model)
			if (sameValue(before[index], after)) continue

			const live = line.spec.read(owner)
			const value = project(line.spec.name.name, live, before[index], after)

			if (!sameValue(live, value)) this._values.set(line.spec, value)
		}
	}

	read(line: TLine, live: unknown): unknown {
		if (line.member !== 0 || this._mount.accepted) return live

		const value = this._values.has(line.spec) ? this._values.get(line.spec) : live
		const patch = this._mount.patches[line.spec.name.name]

		if (!patch || !record(value)) return value

		const next = { ...value }

		for (const [name, entry] of Object.entries(patch)) {
			if (entry == null) delete next[name]
			else next[name] = entry
		}

		return Object.freeze(next)
	}

	onAccept(refresh: () => void): void {
		if (this._mount.accepted) refresh()
		else this._refresh = refresh
	}

	accept(owner: object): void {
		for (const [line, value] of this._writes) line.spec.assign(owner, value)

		this._mount.accept()
		this._refresh?.()

		this._writes.clear()
		this._values.clear()
		this._refresh = undefined
	}
}
