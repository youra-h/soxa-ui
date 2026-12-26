<script lang="ts">
	import { Dynamic, toRootProps, toStyleText } from '../../adapter'
	import SliderItem from './item/Item.svelte'
	import type { SliderProps } from './base.component'
	import type { TSliderBinding } from './setup.component'

	let { binding, props }: { binding: TSliderBinding; props: SliderProps } = $props()
</script>

<!-- Use phrasing elements for the slider inside labels. The control renders an input per thumb and keys thumbs by position. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.rootAria, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	<span class="so-slider__track">
		{#if !binding.state.hasRanges}
			<span class="so-slider__range" style={toStyleText(binding.state.rangeStyle)}></span>
		{/if}{#if props.children}
			{@render props.children()}
		{:else}
			{#each binding.state.shown ?? [] as item (item.uid)}
				<SliderItem ctrl={item} />
			{/each}
		{/if}{#if binding.state.shownMarks && binding.state.shownMarks.length > 0}<span
				class="so-slider__marks"
				aria-hidden="true"
			>
				{#each binding.state.shownMarks as mark, index (index)}
					<span class="so-slider__mark" style={toStyleText(mark.style)} {...mark.dataset}>
						<!-- Svelte trims the edges of the label: the theme hides an empty one by `:empty`. -->
						<span class="so-slider__mark-label">
							{#if props.mark}
								{@render props.mark({ value: mark.value, label: mark.label })}
							{:else}
								{mark.label}
							{/if}
						</span>
					</span>
				{/each}
			</span>{/if}{#each binding.state.thumbs ?? [] as thumb, index}
			<span class="so-slider__thumb" style={toStyleText(thumb.style)} {...thumb.dataset}>
				<input
					class="so-slider__input"
					type="range"
					min={thumb.min}
					max={thumb.max}
					step={thumb.step}
					value={thumb.value}
					name={thumb.name ?? binding.state.name}
					disabled={binding.state.disabled || thumb.disabled}
					{...thumb.aria}
				/>{#if binding.state.tooltipRendered}<span class="so-slider__tooltip" aria-hidden="true">
						{#if props.thumb}
							{@render props.thumb({ value: thumb.value, index })}
						{:else}
							{thumb.value}
						{/if}
					</span>{/if}
			</span>
		{/each}
	</span>
</Dynamic>
