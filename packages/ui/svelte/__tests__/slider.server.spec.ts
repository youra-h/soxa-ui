import { it, expect } from 'vitest'
import { render } from 'svelte/server'
import Example from './SliderInitial.test.svelte'

it.each([false, true])('renders prepared intervals on the server (external=%s)', (external) => {
	const { body } = render(Example, { props: { external } })

	expect(body.match(/so-slider__input/g)).toHaveLength(4)
	expect(body.match(/so-slider__range/g)).toHaveLength(2)
	expect(body).toMatch(/--so-slider-range-start:\s*70%/)
	expect(body.match(/so-slider-item--size-lg/g)).toHaveLength(2)
})
