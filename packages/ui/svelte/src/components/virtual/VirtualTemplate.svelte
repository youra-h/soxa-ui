<script lang="ts">
	import type { VirtualProps } from './base.component'
	import type { TVirtualBinding } from './setup.component'

	let { props }: { binding: TVirtualBinding; props: VirtualProps } = $props()
</script>

{@render props.children?.()}
