<script lang="ts">
	import TagsItemTemplate from './TagsItemTemplate.svelte'
	import { setupTagsItem } from './setup.component'
	import type { TagsItemProps } from './base.component'

	let { ref = $bindable(), ...props }: TagsItemProps = $props()
	const mountId = $props.id()
	const binding = setupTagsItem(() => props, mountId, (node) => (ref = node))
</script>

<TagsItemTemplate {binding} {props} />
