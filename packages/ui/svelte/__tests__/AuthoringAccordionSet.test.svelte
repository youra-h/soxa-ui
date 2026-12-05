<script lang="ts">
	/** Own accordion with own sections, both over the Soxa setups. */
	import OwnAccordion from './AuthoringAccordion.test.svelte'
	import OwnAccordionItem from './AuthoringAccordionItem.test.svelte'
</script>

<OwnAccordion>
	<OwnAccordionItem value="a" text="A">Panel A</OwnAccordionItem>
	<OwnAccordionItem value="b" text="B">Panel B</OwnAccordionItem>
</OwnAccordion>
