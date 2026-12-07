<script lang="ts">
	import FileUploadTemplate from './FileUploadTemplate.svelte'
	import { setupFileUpload } from './setup.component'
	import type { FileUploadProps } from './base.component'

	let { ref = $bindable(), ...props }: FileUploadProps = $props()
	const mountId = $props.id()

	const binding = setupFileUpload(() => props, mountId, (node) => (ref = node))
</script>

<FileUploadTemplate {binding} {props} />
