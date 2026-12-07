<script lang="ts">
	import { Dynamic, RoleIcon, roleIcon, toRootProps, toStyleText } from '../../adapter'
	import type { RatingProps } from './base.component'
	import type { TRatingBinding } from './setup.component'

	let { binding, props }: { binding: TRatingBinding; props: RatingProps } = $props()

	// Resolve the role on each SVG to keep the repeated stars lightweight.
	const STAR = roleIcon('star')
	const ICON = { class: 'so-rating__icon' }
</script>

<!-- The span root fits inside labels. Keep the inputs and thumbs as direct children so the plugins can find them. -->
{#snippet glyph(value: number, filled: boolean)}
	{#if props.icon}
		{@render props.icon({ value, filled })}
	{:else}
		<RoleIcon icon={STAR} attributes={ICON} />
	{/if}
{/snippet}

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	<span class="so-rating__track">
		{#each binding.state.stars ?? [] as star (star.value)}
			<span class="so-rating__star" style={toStyleText(star.style)} aria-hidden="true">
				{@render glyph(star.value, false)}<span class="so-rating__star-fill">{@render glyph(star.value, true)}</span>
			</span>
		{/each}<span class="so-rating__thumb">
			<input
				class="so-rating__input"
				type="range"
				min="0"
				max={binding.state.max}
				step={binding.state.step}
				value={binding.state.value}
				id={binding.state.id}
				name={binding.state.name}
				disabled={binding.state.disabled}
				{...binding.state.aria}
			/>
		</span>
	</span>
</Dynamic>
