<script lang="ts">
	import AccordionTemplate from './AccordionTemplate.svelte'
	import { setupAccordion } from './setup.component'
	import type { AccordionProps } from './base.component'

	let { ref = $bindable(), ...props }: AccordionProps = $props()
	const mountId = $props.id()
	const binding = setupAccordion(() => props, mountId, (node) => (ref = node))
</script>

<AccordionTemplate {binding} {props} />
