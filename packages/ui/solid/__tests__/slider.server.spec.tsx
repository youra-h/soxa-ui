import { it, expect } from 'vitest'
import { renderToString } from 'solid-js/web'
import { Slider } from '@soxa-ui/solid'
import { createEngineSlider } from '@soxa-ui/core'

it.each([false, true])('renders prepared intervals on the server (external=%s)', (external) => {
	const items: { value: [number, number] }[] = [{ value: [0, 30] }, { value: [70, 100] }]
	const engine = external ? createEngineSlider({ items }) : undefined

	const body = renderToString(() => (
		<Slider size="lg" engine={engine} initial={{ items }}>
			<Slider.Item initial={0} />
			<Slider.Item initial={1} />
		</Slider>
	))

	expect(body.match(/so-slider__input/g)).toHaveLength(4)
	expect(body.match(/so-slider__range/g)).toHaveLength(2)
	expect(body).toMatch(/--so-slider-range-start:\s*70%/)
	expect(body.match(/so-slider-item--size-lg/g)).toHaveLength(2)
	expect(engine?.options.get('owner')).toBeUndefined()
})
