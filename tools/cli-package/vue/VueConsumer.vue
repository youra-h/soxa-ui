<script setup lang="ts">
import { ref } from 'vue'
import { Button, Input } from '@soxa-ui/vue'
import AppButton from './AppButton.vue'
import AppInput from './AppInput.vue'

const tick = ref(0)
const values = ref(['initial'])
const side = ref<'leading' | 'trailing' | undefined>('leading')
const clicks = ref(0)

defineExpose({ tick, values, side, clicks })
</script>

<template>
	<output>{{ tick }}</output>
	<template v-for="(_, index) in values" :key="index">
		<Input v-model:value="values[index]">
			<template #leading="{ ctrl }">{{ ctrl.value }}</template>
		</Input>
		<AppInput v-model:value="values[index]" />
		<AppInput v-model:value="values[index]" class="field" data-field="wrapped">
			<template #leading="{ ctrl }">{{ ctrl.value }}</template>
		</AppInput>
	</template>

	<Button text="Direct" class="direct" @click="clicks++">
		<template #default="{ text }">{{ text.toUpperCase() }}</template>
		<template v-if="side" #[side]><i>icon</i></template>
	</Button>
	<AppButton text="Save" class="save" @click="clicks++">
		<template #default="{ text }">{{ text.toUpperCase() }}</template>
		<template v-if="side" #[side]><i>icon</i></template>
	</AppButton>

	<Button text="Direct" class="stable-direct">
		<template #default="{ text }">{{ text.toUpperCase() }}</template>
	</Button>
	<AppButton text="Save" class="stable-save">
		<template #default="{ text }">{{ text.toUpperCase() }}</template>
	</AppButton>

	<!-- @vue-expect-error Both components require a string value. -->
	<Input v-if="false" :value="42" />
	<!-- @vue-expect-error -->
	<AppInput v-if="false" :value="42" />
	<!-- @vue-expect-error Both components require a boolean disabled prop. -->
	<Button v-if="false" :disabled="42" />
	<!-- @vue-expect-error -->
	<AppButton v-if="false" :disabled="42" />
</template>
