<script lang="ts">
	import SkeletonTemplate from './SkeletonTemplate.svelte'
	import { setupSkeleton } from './setup.component'
	import type { SkeletonProps } from './base.component'

	let { ref = $bindable(), ...props }: SkeletonProps = $props()
	const mountId = $props.id()

	const binding = setupSkeleton(() => props, mountId, (node) => (ref = node))
</script>

<SkeletonTemplate {binding} {props} />
