<script lang="ts">
	import { PinInput } from '@soxa-ui/svelte'
	import type { TPreviewProps } from './previews'

	const bind: TPreviewProps = $props()
</script>

<PinInput {...bind} />
