<script lang="ts">
	import CalendarTemplate from './CalendarTemplate.svelte'
	import { setupCalendar } from './setup.component'
	import type { CalendarProps } from './base.component'

	let { ref = $bindable(), ...props }: CalendarProps = $props()
	const mountId = $props.id()

	const binding = setupCalendar(() => props, mountId, (node) => (ref = node))
</script>

<CalendarTemplate {binding} {props} />
