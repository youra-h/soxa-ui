<script lang="ts">
	import GuideTemplate from './GuideTemplate.svelte'
	import { setupGuide } from './setup.component'
	import type { GuideProps } from './base.component'

	let { ref = $bindable(), ...props }: GuideProps = $props()
	const mountId = $props.id()

	const binding = setupGuide(() => props, mountId, (node) => (ref = node))
</script>

<GuideTemplate {binding} />
