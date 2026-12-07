<script lang="ts">
	import CalendarItemTemplate from './CalendarItemTemplate.svelte'
	import { setupCalendarItem } from './setup.component'
	import type { CalendarItemProps } from './base.component'

	let { ref = $bindable(), ...props }: CalendarItemProps = $props()
	const mountId = $props.id()

	const binding = setupCalendarItem(() => props, mountId, (node) => (ref = node))
</script>

<CalendarItemTemplate {binding} {props} />
