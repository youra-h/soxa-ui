<script lang="ts">
	import { clickAction, Dynamic, Teleport, roleIcon, toRootProps, toStyleText } from '../../adapter'
	import Backdrop from '../../adapter/backdrop/Backdrop.svelte'
	import { Button } from '../button'
	import { Icon } from '../icon'

	const CLOSE = roleIcon('close')

	import type { TGuideBinding } from './setup.component'

	let { binding }: { binding: TGuideBinding } = $props()
	const previous = clickAction(() => binding.ctrl.previous())
	const next = clickAction(() => binding.ctrl.next())
	const close = clickAction(() => binding.ctrl.requestClose('button'))
	const panel = { tabindex: '-1' }
</script>

{#if binding.state.rendered}
	<Teleport to={binding.state.target}>
		{#if binding.state.visible && (binding.state.backdropRendered || binding.state.position_spotlight)}
			<div class="so-guide__decoration" style={toStyleText(binding.state.position_layer)} aria-hidden="true">
				{#if binding.state.backdropRendered}
					<Backdrop
						state={{
							backdropClasses: binding.state.backdropClasses,
							layout_backdropStyles: binding.state.position_backdrop,
							visible: true,
						}}
					/>
				{/if}
				{#if binding.state.position_spotlight}
					<div class="so-guide__spotlight" style={toStyleText(binding.state.position_spotlight)}></div>
				{/if}
			</div>
		{/if}
		<Dynamic
			rendered
			tag={binding.state.tag}
			attributes={toRootProps(binding.state, [panel, binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
			attach={binding.attachElement}
		>
			{#if binding.state.step}
				<div class="so-guide__content" aria-live="polite">
					<p class="so-guide__progress">{binding.state.names_labels?.progress}</p>
					<h2 class="so-guide__title">{binding.state.step.title}</h2>
					{#if binding.state.step.description}
						<p class="so-guide__description">{binding.state.step.description}</p>
					{/if}
				</div>
				<div class="so-guide__actions">
					<Button type="button" embedded="guide.previous" disabled={(binding.state.stepNumber ?? 0) <= 1} {@attach previous}>
						{binding.state.names_labels?.previous}
					</Button>
					<Button type="button" embedded="guide.next" {@attach next}>{binding.state.names_labels?.forward}</Button>
				</div>
				{#if binding.state.closable}
					<Button
						type="button"
						embedded="guide.close"
						class="so-guide__close"
						aria_label={binding.state.names_labels?.close}
						{@attach close}
					>
						<Icon embedded="guide.close-icon" tag={CLOSE} />
					</Button>
				{/if}
			{/if}
		</Dynamic>
	</Teleport>
{/if}
