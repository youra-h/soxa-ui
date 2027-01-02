<script lang="ts">
	import { toStyleText } from '@soxa-ui/svelte/authoring'

	const { styles }: { styles: Readonly<Record<string, string>> } = $props()

	/** Compare the declarations with the current Soxa Pro chart serializer. */
	function chartStyleText(styles: Readonly<Record<string, string>>): string {
		return Object.entries(styles)
			.map(([name, value]) => name + ':' + value)
			.join(';')
	}
</script>

<span id="authoring" style={toStyleText(styles)}></span>
<span id="chart" style={chartStyleText(styles)}></span>
