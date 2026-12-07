<script lang="ts">
	import AvatarTemplate from './AvatarTemplate.svelte'
	import { setupAvatar } from './setup.component'
	import type { AvatarProps } from './base.component'

	let { ref = $bindable(), ...props }: AvatarProps = $props()
	const mountId = $props.id()

	const binding = setupAvatar(() => props, mountId, (node) => (ref = node))
</script>

<AvatarTemplate {binding} {props} />
