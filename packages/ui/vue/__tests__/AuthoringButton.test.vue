<script lang="ts">
/** Own markup over the Soxa Button setup (`@soxa-ui/vue/authoring`). */
import { SetupButton } from '../src/authoring'

export default { ...SetupButton, name: 'AuthoringButton' }
</script>

<template>
	<component
		ref="rootElement"
		:is="tag"
		v-if="rendered"
		v-show="visible"
		:class="classes"
		v-bind="{ ...attrs, ...aria, ...dataset }"
	>
		<em class="own-text">{{ text }}</em>
	</component>
</template>
