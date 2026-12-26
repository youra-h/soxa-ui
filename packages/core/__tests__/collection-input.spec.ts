import { expect, it, vi } from 'vitest'
import {
	TListBoxCollectionFacade,
	TListBoxItem,
	TTabsCollectionFacade,
	TTabsItem,
} from '@soxa-ui/core'

function tabs() {
	const a = new TTabsItem({ value: 'a', text: 'A' })
	const b = new TTabsItem({ value: 'b', text: 'B' })
	const facade = new TTabsCollectionFacade({ items: [a, b] })
	const { plain, batch } = facade.extensions
	const changed = vi.fn()

	plain.events.on('change:items', changed)

	return { a, b, facade, batch, plain, changed }
}

it('keeps selected models and replaces only the raw sources in one update', () => {
	const item = new TListBoxItem({ value: 'b', text: 'B' })
	const facade = new TListBoxCollectionFacade({ items: [{ value: 'a' }, item] })
	const { selection, plain } = facade.extensions
	const first = facade.items[0]
	const removed = vi.fn()
	const changed = vi.fn()

	selection.select(item)
	plain.events.on('item:removed', ({ item }) => removed(item))
	plain.events.on('change:items', changed)

	facade.items = [item, { value: 'a', text: 'New' }]

	expect(facade.items[0]).toBe(item)
	expect(facade.items[1]).toBeInstanceOf(TListBoxItem)
	expect(facade.items[1]).not.toBe(first)
	expect(facade.items[1].text).toBe('New')
	expect(selection.isSelected(item)).toBe(true)
	expect(removed).toHaveBeenCalledExactlyOnceWith(first)
	expect(changed).toHaveBeenCalledTimes(1)
})

it('preserves active models across reordering and ignores an echo of the same sequence', () => {
	const { a, b, facade, plain, changed } = tabs()
	const removed = vi.fn()
	const added = vi.fn()

	facade.extensions.activation.activate(b)
	plain.events.on('item:removed', removed)
	plain.events.on('item:added', added)

	facade.items = [b, a]
	facade.items = [...facade.items]

	expect(facade.items[0]).toBe(b)
	expect(facade.items[1]).toBe(a)
	expect(facade.extensions.activation.activeItem).toBe(b)
	expect(removed).not.toHaveBeenCalled()
	expect(added).not.toHaveBeenCalled()
	expect(changed).toHaveBeenCalledTimes(1)
})

it('respects cancelled moves, insertions and removals without moving a sibling around a veto', () => {
	const { a, b, facade, batch, plain, changed } = tabs()
	const removed = vi.fn()
	const added = vi.fn()

	batch.events.on('items:removed', removed)
	batch.events.on('items:added', added)
	plain.events.on('item:move:before', (e) => {
		if (e.item === b) e.preventDefault()
	})
	plain.events.on('item:add:before', (e) => e.preventDefault())
	plain.events.on('item:remove:before', (e) => e.preventDefault())

	facade.items = [b, a]
	facade.items = [{ value: 'new' }, a, b]
	facade.items = [b]

	expect(facade.items[0]).toBe(a)
	expect(facade.items[1]).toBe(b)
	expect(changed).not.toHaveBeenCalled()
	expect(removed).not.toHaveBeenCalled()
	expect(added).not.toHaveBeenCalled()
})

it('removes omitted markup without a key and reports only accepted changes', () => {
	const { a, b, batch, plain, changed } = tabs()
	const removed = vi.fn()
	const added = vi.fn()
	const next = [b, { value: 'c' }]

	batch.hold(a)
	batch.events.on('items:removed', removed)
	batch.events.on('items:added', added)
	plain.events.on('item:removed', ({ item }) => expect(item).toBe(a))

	batch.items = next

	expect(batch.items[0]).toBe(b)
	expect(batch.items[1].value).toBe('c')
	expect(removed).toHaveBeenCalledExactlyOnceWith([a])
	expect(added).toHaveBeenCalledExactlyOnceWith(next)
	expect(changed).toHaveBeenCalledTimes(1)
})

it('keeps trackBy holds and leaves explicit rebuilds and clears to the batch', () => {
	const { a, b, facade, batch, plain } = tabs()
	const removed = vi.fn()
	plain.events.on('item:removed', ({ item }) => removed(item))
	batch.hold(b)
	facade.trackBy = (item) => item.value

	facade.items = [{ value: 'a', text: 'Edited' }]

	expect(facade.items[0]).toBe(a)
	expect(a.text).toBe('Edited')
	expect(facade.items[1]).toBe(b)
	expect(removed).not.toHaveBeenCalled()

	facade.trackBy = undefined
	batch.update([b])

	expect(removed).toHaveBeenCalledTimes(2)
	expect(removed).toHaveBeenCalledWith(b)

	facade.items = []

	expect(facade.items).toHaveLength(0)
})
