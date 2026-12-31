<script lang="ts">
	import AppButton from './AppButton.svelte'
	import AppInput from './AppInput.svelte'
	import AppLabel from './AppLabel.svelte'

	let input = $state<Element | null>()
	let label = $state<Element | null>()
	let button = $state<Element | null>()

	export function refs() {
		return { input, label, button }
	}
</script>

<AppLabel bind:ref={label} text="Email">
	<AppInput bind:ref={input} placeholder="you@example.com" />
</AppLabel>
<AppInput aria-label="Name" value="Ada" />
<AppButton bind:ref={button} disabled>Save</AppButton>
