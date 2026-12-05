<script lang="ts">
/** Own owner markup over the Soxa Accordion setup: sections come from the slot. */
import { SetupAccordion } from '../src/authoring'

export default { ...SetupAccordion, name: 'AuthoringAccordion' }
</script>

<template>
	<div ref="rootElement" v-if="rendered" :class="classes" v-bind="attrs">
		<slot />
	</div>
</template>
