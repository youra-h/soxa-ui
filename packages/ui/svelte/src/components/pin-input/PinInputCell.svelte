<script lang="ts">
	import type { IPinInputField } from '@soxa-ui/plugins'
	import { fieldText } from '../../adapter'

	let { field }: { field: IPinInputField } = $props()
	const text = fieldText(() => field.value)
</script>

<input
	class="so-pin-input__cell"
	{...field.attrs}
	disabled={field.disabled}
	readonly={field.readonly}
	required={field.required}
	{...text}
/>
