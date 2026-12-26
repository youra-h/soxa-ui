<script lang="ts">
import SetupSliderItem from './setup.component'

export default { ...SetupSliderItem }
</script>

<template>
	<component
		ref="rootElement"
		:is="tag"
		v-if="rendered"
		v-show="visible"
		:class="classes"
		:style="slider_rangeStyle"
		v-bind="{ ...attrs, ...dataset }"
	/>
</template>
