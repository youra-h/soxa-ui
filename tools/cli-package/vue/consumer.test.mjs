import { expect, test } from 'vitest'
import { createApp, nextTick } from 'vue'
import { Button, Input } from '@soxa-ui/vue'
import { AppButton } from './AppButton.vue'
import { AppInput } from './AppInput.vue'
import Consumer from './VueConsumer.vue'

test('keeps the original exports and forwards attributes, slots and model updates', async () => {
	expect(AppInput).toBe(Input)
	expect(AppButton).toBe(Button)

	const app = createApp(Consumer)
	const host = document.createElement('div')
	let inputUpdates = 0
	const buttonUpdates = new Map()

	app.mixin({
		updated() {
			if (this.$.type === Input) inputUpdates++
			if (this.$.type === Button) {
				buttonUpdates.set(this.$el, (buttonUpdates.get(this.$el) ?? 0) + 1)
			}
		},
	})

	document.body.append(host)
	const vm = app.mount(host)

	try {
		// Input attaches its native listener on the first frame.
		await new Promise(requestAnimationFrame)

		const field = host.querySelector('input[data-field="wrapped"]')
		const button = host.querySelector('button.save')
		const direct = host.querySelector('button.direct')
		const stable = host.querySelector('button.stable-save')
		const stableDirect = host.querySelector('button.stable-direct')

		expect(field.value).toBe('initial')
		expect(host.querySelectorAll('[data-field]')).toHaveLength(1)
		expect(button.className.split(' ').filter((name) => name === 'save')).toHaveLength(1)
		expect(button.textContent).toBe('iconSAVE')
		expect(stable.textContent).toBe('SAVE')
		expect(stableDirect.textContent).toBe('DIRECT')

		// v-for recreates the model listener on each unrelated parent update.
		inputUpdates = 0
		buttonUpdates.clear()

		for (let i = 0; i < 10; i++) {
			vm.tick++
			await nextTick()
		}

		expect(host.querySelector('output').textContent).toBe('10')
		expect(inputUpdates).toBe(0)
		expect(buttonUpdates.get(direct)).toBe(10)
		expect(buttonUpdates.get(button)).toBe(10)
		expect(buttonUpdates.has(stableDirect)).toBe(false)
		expect(buttonUpdates.has(stable)).toBe(false)

		vm.side = 'trailing'
		button.click()
		field.value = 'edited'
		field.dispatchEvent(new Event('input', { bubbles: true }))
		await nextTick()

		expect(inputUpdates).toBeGreaterThan(0)
		expect(vm.clicks).toBe(1)
		expect(button.textContent).toBe('SAVEicon')
		expect(vm.values[0]).toBe('edited')
		expect(host.querySelector('.field .so-input__leading').textContent).toBe('edited')
		expect(host.querySelector('input').value).toBe('edited')

		vm.side = undefined
		vm.values[0] = 'reset'
		await nextTick()

		expect(button.textContent).toBe('SAVE')
		expect(field.value).toBe('reset')
	} finally {
		app.unmount()
		host.remove()
	}
})
