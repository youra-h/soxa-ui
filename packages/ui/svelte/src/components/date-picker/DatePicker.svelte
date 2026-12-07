<script lang="ts">
	import DatePickerTemplate from './DatePickerTemplate.svelte'
	import { setupDatePicker } from './setup.component'
	import type { DatePickerProps } from './base.component'

	let { ref = $bindable(), ...props }: DatePickerProps = $props()
	const mountId = $props.id()

	const binding = setupDatePicker(() => props, mountId, (node) => (ref = node))
</script>

<DatePickerTemplate {binding} {props} />
