// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { TPinInput } from '@soxa-ui/core'
import { TElementPlugin, TIdPlugin, TPinInputPlugin, TPluginBundle } from '../src'

describe('PinInput plugin lifetime', () => {
	it('detaches from a surviving owner and sibling plugins when removed', async () => {
		const owner = new TPinInput()
		const bundle = new TPluginBundle(owner)
			.use(TIdPlugin)
			.use(TElementPlugin)
			.use(TPinInputPlugin)
		const pin = bundle.get(TPinInputPlugin)
		const id = bundle.get(TIdPlugin)
		const element = bundle.get(TElementPlugin)
		if (!pin || !id || !element) throw new Error('Missing installed plugins')

		const changed = vi.fn()
		pin.events.on('change:fields', changed)
		id.id = 'before-removal'
		expect(changed).toHaveBeenCalledOnce()

		bundle.remove(TPinInputPlugin)
		changed.mockClear()
		const root = document.createElement('div')
		const subscribe = vi.spyOn(root, 'addEventListener')
		try {
			owner.value = ['1']
			id.id = 'after-removal'
			element.element = root
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
			expect(changed).not.toHaveBeenCalled()
			expect(subscribe).not.toHaveBeenCalled()
		} finally {
			bundle.destroy()
			subscribe.mockRestore()
		}
	})
})
