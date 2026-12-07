<script lang="ts">
	import IconTemplate from './IconTemplate.svelte'
	import { setupIcon } from './setup.component'
	import type { IconProps } from './base.component'

	let { ref = $bindable(), ...props }: IconProps = $props()
	const mountId = $props.id()
	const binding = setupIcon(() => props, mountId, (node) => (ref = node))
</script>

<IconTemplate {binding} {props} />
