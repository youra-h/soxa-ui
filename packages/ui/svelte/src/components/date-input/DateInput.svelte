<script lang="ts">
	import DateInputTemplate from './DateInputTemplate.svelte'
	import { setupDateInput } from './setup.component'
	import type { DateInputProps } from './base.component'

	let { ref = $bindable(), ...props }: DateInputProps = $props()
	const mountId = $props.id()

	const binding = setupDateInput(() => props, mountId, (node) => (ref = node))
</script>

<DateInputTemplate {binding} {props} />
