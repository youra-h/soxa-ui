<script lang="ts">
	import RatingTemplate from './RatingTemplate.svelte'
	import { setupRating } from './setup.component'
	import type { RatingProps } from './base.component'

	let { ref = $bindable(), ...props }: RatingProps = $props()
	const mountId = $props.id()

	const binding = setupRating(() => props, mountId, (node) => (ref = node))
</script>

<RatingTemplate {binding} {props} />
