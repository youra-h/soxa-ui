<script lang="ts">
import SetupPinInput from './setup.component'
export default { ...SetupPinInput }
</script>
<template>
	<component
		ref="rootElement"
		:is="tag"
		v-if="rendered"
		v-show="visible"
		:class="classes"
		v-bind="{ ...attrs, ...aria, ...dataset, ...containerAttrs, ...controlAttrs }"
	>
		<template v-for="(field, position) in pin_fields" :key="position">
			<span v-if="field.index < 0" class="so-pin-input__separator" v-bind="field.attrs">{{
				field.literal
			}}</span>
			<input
				v-else
				class="so-pin-input__cell"
				v-bind="field.attrs"
				:value="field.value"
				:disabled="field.disabled"
				:readonly="field.readonly"
				:required="field.required"
			/>
		</template>
		<input
			type="hidden"
			:name="name"
			:value="text"
			:disabled="disabled"
			:form="form || undefined"
		/>
	</component>
</template>
