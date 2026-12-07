<script lang="ts">
	import TagsTemplate from './TagsTemplate.svelte'
	import { setupTags } from './setup.component'
	import type { TagsProps } from './base.component'

	let { ref = $bindable(), ...props }: TagsProps = $props()
	const mountId = $props.id()
	const binding = setupTags(() => props, mountId, (node) => (ref = node))
</script>

<TagsTemplate {binding} {props} />
