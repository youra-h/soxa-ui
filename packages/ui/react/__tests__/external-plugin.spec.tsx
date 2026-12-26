// @vitest-environment jsdom

/**
 * Плагин, поставленный снаружи: пропсы через `pluginProps`, события через `onPluginEvent`.
 *
 * Тот же канал, что во Vue (`:plugin-props`, `@plugin:event`), Angular и Web
 * Components: поверхность компонента одна на тип, а контракт внешнего плагина
 * известен только в рантайме (`definePlugin` записывает его за классом).
 */

import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import type { ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { TButton } from '@soxa-ui/core'
import { TBasePlugin, TPluginBundle } from '@soxa-ui/plugins'
import type { TPluginEvents } from '@soxa-ui/plugins'
import { definePlugin, usePlugins } from '@soxa-ui/setup'
import { Button } from '@soxa-ui/react'
import { transition } from './lifecycle-transition'

type TStepEvents = TPluginEvents & {
	'change:size': (size: number) => void
	step: (value: number) => void
}

class TStepPlugin extends TBasePlugin<TButton, TStepEvents> {
	static defaultValues = { size: 1 }

	private _size = TStepPlugin.defaultValues.size

	get size(): number {
		return this._size
	}

	set size(value: number) {
		if (value === this._size) return

		this._size = value
		this.events.emit('change:size', value)
	}

	step(): void {
		this.events.emit('step', this._size)
	}
}

definePlugin({
	ctor: TStepPlugin,
	namespace: 'step',
	contribution: {
		props: { size: { type: Number, triggers: ['change:size'] } },
		events: ['step'],
	},
})

let root: Root | null = null
let dispose: (() => void) | null = null

function render(element: ReactElement): void {
	if (!root) {
		const target = document.createElement('div')

		document.body.appendChild(target)
		root = createRoot(target)
	}

	const current = root

	act(() => current.render(element))
}

/** Набор кнопки приходит в `onBundleCreate` на микрозадаче. */
async function flush(): Promise<void> {
	await act(async () => {
		await Promise.resolve()
	})
}

afterEach(() => {
	const current = root

	if (current) act(() => current.unmount())

	root = null
	dispose?.()
	dispose = null
	document.body.innerHTML = ''
})

describe('плагин снаружи · pluginProps и onPluginEvent', () => {
	it('плагин реестра получает значение и его смену', async () => {
		dispose = usePlugins(TButton, [TStepPlugin])

		const received: { bundle?: TPluginBundle } = {}
		const onBundleCreate = (value: unknown) => {
			if (value instanceof TPluginBundle) received.bundle = value
		}

		render(<Button text="Ok" pluginProps={{ step_size: 5 }} onBundleCreate={onBundleCreate} />)
		await flush()

		const plugin = () => received.bundle?.get(TStepPlugin)

		expect(plugin()?.size).toBe(5)

		render(<Button text="Ok" pluginProps={{ step_size: 7 }} onBundleCreate={onBundleCreate} />)

		expect(plugin()?.size).toBe(7)

		render(<Button text="Ok" onBundleCreate={onBundleCreate} />)

		expect(plugin()?.size).toBe(1)
	})

	it('плагин из `onBundleCreate` получает ждавшее его значение, события — конвертом', async () => {
		const received: { bundle?: TPluginBundle } = {}
		const onPluginEvent = vi.fn()
		const onBundleCreate = (value: unknown) => {
			if (!(value instanceof TPluginBundle)) return

			value.use(TStepPlugin)
			received.bundle = value
		}

		render(
			<Button
				text="Ok"
				pluginProps={{ step_size: 3 }}
				onBundleCreate={onBundleCreate}
				onPluginEvent={onPluginEvent}
			/>,
		)
		await flush()

		const plugin = received.bundle?.get(TStepPlugin)

		expect(plugin?.size).toBe(3)

		act(() => plugin?.step())

		expect(onPluginEvent).toHaveBeenCalledWith({ name: 'step:step', args: [3] })
	})
})

it('installs registered plugins with the accepted controller inputs once', async () => {
	const ctrl = new TButton()
	const sizes: number[] = []
	const installed = vi.spyOn(TStepPlugin.prototype, 'install')

	dispose = usePlugins(TButton, [TStepPlugin])

	const collect = (bundle: unknown) => {
		if (bundle instanceof TPluginBundle) {
			const plugin = bundle.get(TStepPlugin)

			if (plugin) sizes.push(plugin.size)
		}
	}

	try {
		const states = await transition(
			<Button key="a" ctrl={ctrl} pluginProps={{ step_size: 2 }} onBundleCreate={collect} />,
			<Button key="b" ctrl={ctrl} pluginProps={{ step_size: 7 }} onBundleCreate={collect} />,
			() => ({ calls: installed.mock.calls.length, sizes: [...sizes] }),
		)

		const live = { calls: 1, sizes: [2] }

		expect(states).toEqual({
			before: live,
			suspended: live,
			cancelled: live,
			accepted: { calls: 2, sizes: [2, 7] },
		})
	} finally {
		installed.mockRestore()
	}
})
