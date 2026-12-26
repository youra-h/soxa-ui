import { expect, it, vi } from 'vitest'
import { TButton } from '@soxa-ui/core'
import { TPluginMount } from '@soxa-ui/plugins'
import { ButtonDescriptor, CommonProfile, createAdapterContext } from '@soxa-ui/setup'

function attempt(ctrl: TButton, props: object) {
	const pluginMount = new TPluginMount()
	pluginMount.patch('props', { ...ctrl.getProps() })

	const context = createAdapterContext(ButtonDescriptor(), { ctrl, props, pluginMount })
	const link = context.connect(CommonProfile)

	return { context, link }
}

it('keeps two snapshots independent of each other and the live controller', async () => {
	const ctrl = new TButton({ text: 'Live', disabled: true })
	const announce = vi.fn()
	const change = vi.fn()

	ctrl.events.on('bundle:create', announce)
	ctrl.events.on('change:text', change)
	ctrl.aria.add('aria-label', 'Live action')

	const props = { text: 'Accepted', aria_label: 'Next', disabled: false, visible: false }
	const first = attempt(ctrl, { text: 'Discarded', rendered: false })
	const second = attempt(ctrl, props)

	try {
		const snapshot = second.link.state.getSnapshot()

		expect(first.link.state.getSnapshot()).toMatchObject({ text: 'Discarded', rendered: false })
		expect(snapshot).toMatchObject({
			text: 'Accepted',
			aria: { 'aria-label': 'Next' },
			disabled: true,
			visible: false,
			present: false,
		})
		expect(second.context.instance).toBe(ctrl)
		expect(second.link.owners[0]).toBe(ctrl)

		first.context.destroy()
		first.context.attach()
		await Promise.resolve()

		expect(announce).not.toHaveBeenCalled()
		expect(change).not.toHaveBeenCalled()
		expect(ctrl.text).toBe('Live')
		expect(ctrl.aria.get('aria-label')).toBe('Live action')
		expect(second.link.state.getSnapshot()).toBe(snapshot)

		second.context.attach()
		second.context.attach()
		await Promise.resolve()

		expect(announce).toHaveBeenCalledTimes(1)
		expect(change).toHaveBeenCalledTimes(1)
		expect(ctrl.text).toBe('Accepted')
		expect(ctrl.disabled).toBe(true)
		expect(ctrl.visible).toBe(false)
		expect(ctrl.rendered).toBe(true)
		expect(ctrl.aria.get('aria-label')).toBe('Next')

		ctrl.text = 'User edit'
		second.link.inputs.full(props)

		expect(ctrl.text).toBe('User edit')
	} finally {
		first.context.destroy()
		second.context.destroy()
	}
})

it.each([true, false])(
	'reads a rewritten value without a subscription, read before acceptance=%s',
	(readBefore) => {
		const ctrl = new TButton({ text: 'Previous' })
		const before = vi.fn()

		ctrl.events.on('change:text:before', (event) => {
			before()
			event.value = 'Normalized'
		})

		const { context, link } = attempt(ctrl, { text: 'Incoming' })

		try {
			if (readBefore) expect(link.state.getSnapshot().text).toBe('Incoming')
			expect(before).not.toHaveBeenCalled()

			context.attach()

			expect(before).toHaveBeenCalledTimes(1)
			expect(link.state.getSnapshot().text).toBe('Normalized')
		} finally {
			context.destroy()
		}
	},
)

it('leaves acceptance of a plain plugin gate to its existing preparation policy', () => {
	const ctrl = new TButton()
	const pluginMount = new TPluginMount()
	const context = createAdapterContext(ButtonDescriptor(), {
		ctrl,
		pluginMount,
		props: { text: 'Direct' },
	})

	try {
		expect(ctrl.text).toBe('Direct')

		context.attach()

		expect(pluginMount.accepted).toBe(false)
	} finally {
		context.destroy()
	}
})
