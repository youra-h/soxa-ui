<script lang="ts">
import SetupStepperContent from './setup.component'

export type { StepperContentProps } from './base.component'
export default { ...SetupStepperContent }
</script>

<template>
	<component
		ref="rootElement"
		:is="tag"
		v-if="rendered && active"
		v-show="visible"
		:class="classes"
		v-bind="{ ...attrs, ...dataset, ...aria }"
	>
		<slot />
	</component>
</template>
