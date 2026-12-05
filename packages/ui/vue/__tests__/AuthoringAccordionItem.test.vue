<script lang="ts">
/**
 * Own section markup over the Soxa AccordionItem setup: the header is a plain
 * button, the collection commands come from the binding's `context`.
 */
import { SetupAccordionItem } from '../src/authoring'

export default { ...SetupAccordionItem, name: 'AuthoringAccordionItem' }
</script>

<template>
	<section
		ref="rootElement"
		v-if="rendered"
		:class="classes"
		v-bind="{ ...dataset, ...containerAttrs, ...attrs }"
	>
		<button
			type="button"
			class="own-header"
			v-bind="{ ...aria, ...controlAttrs }"
			@click="context?.adapters.selection.toggle()"
		>
			{{ text }}
		</button>
		<div class="own-panel" v-bind="contentAria">
			<slot :item="ctrl" />
		</div>
	</section>
</template>
