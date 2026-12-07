<script lang="ts">
	import BadgeTemplate from './BadgeTemplate.svelte'
	import { setupBadge } from './setup.component'
	import type { BadgeProps } from './base.component'

	let { ref = $bindable(), ...props }: BadgeProps = $props()
	const mountId = $props.id()
	const binding = setupBadge(() => props, mountId, (node) => (ref = node))
</script>

<BadgeTemplate {binding} {props} />
