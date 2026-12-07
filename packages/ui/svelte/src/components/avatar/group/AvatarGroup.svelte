<script lang="ts">
	import AvatarGroupTemplate from './AvatarGroupTemplate.svelte'
	import { setupAvatarGroup } from './setup.component'
	import type { AvatarGroupProps } from './base.component'

	let { ref = $bindable(), ...props }: AvatarGroupProps = $props()
	const mountId = $props.id()

	const binding = setupAvatarGroup(() => props, mountId, (node) => (ref = node))
</script>

<AvatarGroupTemplate {binding} {props} />
