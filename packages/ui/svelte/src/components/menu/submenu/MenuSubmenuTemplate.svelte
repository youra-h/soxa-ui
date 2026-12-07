<script lang="ts" module>
	import type { IMenuItem, TGroupSection, TMenuSubmenuEntries } from '@soxa-ui/core'
	import { MenuGroup } from '../group'
	import { MenuItem } from '../item'
	import { MenuSeparator } from '../separator'
	import MenuSubmenu from './Submenu.svelte'
	import type { MenuSubmenuProps } from './base.component'

	/** Owner state required by items from data, whether in a menu or submenu. */
	type TItemsState = {
		readonly sections?: ReadonlyArray<TGroupSection<IMenuItem>>
		readonly submenus?: TMenuSubmenuEntries
		readonly groupSeparators?: boolean
	}

	/** Item slots from data are shared across levels and keep the same names in submenus. */
	type TItemSlots = Pick<
		MenuSubmenuProps,
		'item' | 'item-leading' | 'item-trailing' | 'item-header' | 'item-arrow-icon' | 'item-content'
	>

	export { drawItems }
</script>

<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { ItemRow } from '../../item-row'
	import { Frame } from '../../frame'
	import { Icon } from '../../icon'

	import type { MenuSubmenuAttributes } from './base.component'
	import type { TMenuSubmenuBinding } from './setup.component'

	let { binding, props }: { binding: TMenuSubmenuBinding; props: MenuSubmenuProps } = $props()
	const expand = clickAction(() => binding.context?.adapters.menu.open())

	const ARROW = roleIcon('arrowRight')
</script>

<!--
	Items from data use one module snippet for menus and submenus. It cannot access an instance
	`<script>`, so menu parts and the submenu itself are module imports.
-->
{#snippet drawItems(state: TItemsState, slots: TItemSlots)}
	{#each state.sections ?? [] as section, index (section.key)}
		{#if state.groupSeparators && index > 0}<MenuSeparator />{/if}{#if section.group}
			<MenuGroup label={section.group.label}
				>{@render drawSection(section, state, slots)}</MenuGroup
			>
		{:else}
			{@render drawSection(section, state, slots)}
		{/if}
	{/each}
{/snippet}

{#snippet drawSection(section: TGroupSection<IMenuItem>, state: TItemsState, slots: TItemSlots)}
	{#each section.items as item (item.uid)}
		{@render drawItem(item, state, slots)}
	{/each}
{/snippet}

<!--
	Svelte still reads props for a removed submenu item after its entry disappears: spreading an
	empty entry is safe, while `entry.ctrl` would throw. Only provided slots are relayed because
	snippets are opaque.
-->
{#snippet drawItem(item: IMenuItem, state: TItemsState, slots: TItemSlots)}
	{@const entry = state.submenus?.get(item)}
	{#snippet leading()}
		{@render slots['item-leading']?.({ item })}
	{/snippet}
	{#snippet content(scope: { text: string })}
		{@render slots.item?.({ ...scope, item })}
	{/snippet}
	{#snippet trailing()}
		{@render slots['item-trailing']?.({ item })}
	{/snippet}
	{#snippet header(scope: { text: string; open: boolean })}
		{@render slots['item-header']?.({ ...scope, item })}
	{/snippet}
	{#snippet arrow()}
		{@render slots['item-arrow-icon']?.({ item })}
	{/snippet}
	{#snippet panel()}
		{@render slots['item-content']?.({ item })}
	{/snippet}
	{#if entry}
		<MenuSubmenu
			{...entry}
			leading={slots['item-leading'] ? leading : undefined}
			header={slots['item-header'] ? header : undefined}
			arrow-icon={slots['item-arrow-icon'] ? arrow : undefined}
			children={slots['item-content'] ? panel : undefined}
			item={slots.item}
			item-leading={slots['item-leading']}
			item-trailing={slots['item-trailing']}
			item-header={slots['item-header']}
			item-arrow-icon={slots['item-arrow-icon']}
			item-content={slots['item-content']}
		/>
	{:else}
		<MenuItem
			ctrl={item}
			leading={slots['item-leading'] ? leading : undefined}
			trailing={slots['item-trailing'] ? trailing : undefined}
			children={slots.item ? content : undefined}
		/>
	{/if}
{/snippet}

<!--
	Openness uses the panel's `visible`, not `rendered`: closing must not clear the collection.
	Panel items read the submenu lift: `Teleport` mounts them with location contexts.
	Parts and the icon wrapper are adjacent: Svelte whitespace would become text, and the theme
	hides an empty icon with `:empty`.
-->
{#snippet arrowIcon()}
	{#if props['arrow-icon']}
		{@render props['arrow-icon']()}
	{:else}
		<Icon embedded="menu.arrow" tag={ARROW} size={binding.state.size} />
	{/if}
{/snippet}

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.dataset, binding.state.attrs],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	<ItemRow
		embedded="menu.row"
		tag="div"
		size={binding.state.size}
		disabled={binding.state.disabled}
		{...binding.state.aria}
		{...toControlAttrs<MenuSubmenuAttributes>(binding.forwardProps)}
		{@attach expand}
	>
		{#snippet leading()}
			<span class="so-menu-item__icon">{@render props.leading?.()}</span>
		{/snippet}
		{#if props.header}
			{@render props.header({ text: binding.state.text ?? '', open: binding.state.open ?? false })}
		{:else}
			{binding.state.text}
		{/if}
		{#snippet trailing()}
			<span class="so-menu-item__arrow" aria-hidden="true">{@render arrowIcon()}</span>
		{/snippet}
	</ItemRow><Frame
		embedded="menu.submenu-frame"
		class={binding.state.panelClasses}
		tabindex={-1}
		visible={binding.state.visible && binding.state.open}
		strategy="fixed"
		anchor_anchor={binding.rootElement}
		anchor_placement="end-start"
		{...binding.state.panelAria}
		{...binding.state.dismiss_ownerAttribute}
	>
		<!-- Items from the panel's first opening on (`contentRendered`) -->
		<div class="so-menu__list">
			{#if binding.state.contentRendered}
				{#if props.children}
					{@render props.children()}
				{:else}
					{@render drawItems(binding.state, props)}
				{/if}
			{/if}
		</div>
	</Frame>
</Dynamic>
