<script lang="ts">
	import AccordionItemTemplate from './AccordionItemTemplate.svelte'
	import { setupAccordionItem } from './setup.component'
	import type { AccordionItemProps } from './base.component'

	let { ref = $bindable(), ...props }: AccordionItemProps = $props()
	const mountId = $props.id()
	const binding = setupAccordionItem(() => props, mountId, (node) => (ref = node))
</script>

<AccordionItemTemplate {binding} {props} />
