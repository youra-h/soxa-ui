<script setup lang="ts">
import { ref } from 'vue'
import type { TValuePayload } from '@soxa-ui/core'
import { Button, FileUpload } from '@soxa-ui/vue'

const count = ref(0)
const submitted = ref('')

function changed({ newValue }: TValuePayload<readonly File[]>) {
	count.value = newValue.length
}

function readAttachments(event: SubmitEvent) {
	const form = event.currentTarget
	if (!(form instanceof HTMLFormElement)) return
	const entries = new FormData(form).getAll('attachments')
	submitted.value = entries
		.map((entry) => (entry instanceof File ? entry.name : entry))
		.join(', ')
}
</script>

<template>
	<section>
		<h2>Travel attachments</h2>
		<form @submit.prevent="readAttachments">
			<FileUpload
				name="attachments"
				accept=".txt"
				multiple
				required
				:max-files="2"
				@change:files="changed"
			/>
			<Button type="submit" text="Check attachments" />
			<output data-testid="attachment-count">{{ count }}</output>
			<output data-testid="submitted-attachments">{{ submitted }}</output>
		</form>
	</section>
</template>
