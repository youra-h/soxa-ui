/**
 * Verify the owner-to-item slot maps against setup's relay table.
 * Table forwards cells through rows and Menu forwards inert samples through
 * nested submenus. Scope restrictions are tested separately on bound copies.
 */

import { describe, it, expect } from 'vitest'
import { ACCORDION_ITEM_SLOTS } from '../src/components/accordion/accordion.template'
import { CALENDAR_ITEM_SLOTS } from '../src/components/calendar/calendar.template'
import { DATE_PICKER_CALENDAR_SLOTS } from '../src/components/date-picker/date-picker.template'
import { LIST_BOX_ITEM_SLOTS } from '../src/components/list-box/list-box.template'
import {
	MENU_ITEM_SLOTS,
	MENU_SUBMENU_SLOTS,
	MENU_SUBMENU_TEMPLATES,
} from '../src/components/menu/items'
import { PAGINATION_ITEM_SLOTS } from '../src/components/pagination/pagination.template'
import { RADIO_GROUP_ITEM_SLOTS } from '../src/components/radio-group/radio-group.template'
import { SELECT_ITEM_SLOTS } from '../src/components/select/select.template'
import { TABLE_COLUMN_SLOTS, TABLE_ROW_SLOTS } from '../src/components/table/table.template'
import { TABS_ITEM_SLOTS } from '../src/components/tabs/tabs.template'
import { TAGS_ITEM_SLOTS } from '../src/components/tags/tags.template'
import { TOASTS_ITEM_SLOTS } from '../src/components/toasts/toasts.template'
import { type TItemSlots } from '../src/adapter/template/parts'
// Таблица пробросов сторожа setup — строки «владелец, слот ← источник, слот, ключ»
import RELAYS_SOURCE from '../../../setup/__tests__/item-slots.spec.ts?raw'

/**
 * Строка таблицы пробросов: `['Tabs', 'item-leading', 'Tabs.Item', 'leading', 'item'],`,
 * у таблицы — `['Table', 'header', 'Table.Column', 'default', 'column'],`, у
 * подменю — `['Menu.Submenu', 'item', 'Menu.Item', 'default', 'item'],`.
 */
const RELAY_ROW = /\['([\w.]+)', '([\w-]+)', '([\w.]+)', '([\w-]+)', (?:'\w+'|null)\]/g

/** Пробросы владельца в его часть из таблицы сторожа: «слот владельца → слот части». */
function relaysOf(owner: string, source: string): string[] {
	const relays: string[] = []

	for (const [, name, slot, part, from] of RELAYS_SOURCE.matchAll(RELAY_ROW)) {
		if (name === owner && part === source) relays.push(`${slot} → ${from}`)
	}

	return relays.sort()
}

/** Карты копий — тем же видом, что пробросы: «слот владельца → слот элемента». */
const pairsOf = (...maps: TItemSlots[]): string[] =>
	maps.flatMap((map) => Object.entries(map).map(([slot, from]) => `${slot} → ${from}`)).sort()

describe('карта копий образцов — строки таблицы пробросов', () => {
	it.each([
		['Tabs', TABS_ITEM_SLOTS],
		['Accordion', ACCORDION_ITEM_SLOTS],
		['RadioGroup', RADIO_GROUP_ITEM_SLOTS],
		['ListBox', LIST_BOX_ITEM_SLOTS],
		['Tags', TAGS_ITEM_SLOTS],
		['Select', SELECT_ITEM_SLOTS],
		['Pagination', PAGINATION_ITEM_SLOTS],
		['Toasts', TOASTS_ITEM_SLOTS],
		['Calendar', CALENDAR_ITEM_SLOTS],
	] as const)('%s', (owner, slots) => {
		const relays = relaysOf(owner, `${owner}.Item`)

		// Сверка не впустую: строки владельца в таблице нашлись
		expect(relays.length).toBeGreaterThan(0)
		expect(pairsOf(slots)).toEqual(relays)
	})

	it.each([
		['Column', TABLE_COLUMN_SLOTS],
		['Row', TABLE_ROW_SLOTS],
	] as const)('Table.%s', (part, slots) => {
		const relays = relaysOf('Table', `Table.${part}`)

		expect(relays.length).toBeGreaterThan(0)
		expect(pairsOf(slots)).toEqual(relays)
	})

	it.each([
		['Menu', 'Menu.Item', [MENU_ITEM_SLOTS]],
		['Menu', 'Menu.Submenu', [MENU_SUBMENU_SLOTS, MENU_SUBMENU_TEMPLATES]],
		['Menu.Submenu', 'Menu.Item', [MENU_ITEM_SLOTS]],
		['Menu.Submenu', 'Menu.Submenu', [MENU_SUBMENU_SLOTS, MENU_SUBMENU_TEMPLATES]],
	] as const)('%s → %s', (owner, part, maps) => {
		const relays = relaysOf(owner, part)

		expect(relays.length).toBeGreaterThan(0)
		expect(pairsOf(...maps)).toEqual(relays)
	})

	it('DatePicker → Calendar', () => {
		const relays = relaysOf('DatePicker', 'Calendar')

		expect(relays.length).toBeGreaterThan(0)
		expect(pairsOf(DATE_PICKER_CALENDAR_SLOTS)).toEqual(relays)
	})
})
