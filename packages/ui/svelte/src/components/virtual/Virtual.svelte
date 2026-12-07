<script lang="ts">
	import VirtualTemplate from './VirtualTemplate.svelte'
	import { setupVirtual } from './setup.component'
	import type { VirtualProps } from './base.component'

	const props: VirtualProps = $props()
	const mountId = $props.id()

	const binding = setupVirtual(() => props, mountId)
</script>

<VirtualTemplate {binding} {props} />
