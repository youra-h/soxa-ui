<script lang="ts">
	import { hasIcon } from '@soxa-ui/setup'
	import { Dynamic, toRootProps, roleIcon } from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { FileUploadProps } from './base.component'
	import type { TFileUploadBinding } from './setup.component'

	let { binding, props }: { binding: TFileUploadBinding; props: FileUploadProps } = $props()

	const uploadIcon = roleIcon(hasIcon('upload') ? 'upload' : 'arrowUpward')
	const removeIcon = roleIcon('close')
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	<input
		class="so-file-upload__input"
		type="file"
		tabindex="-1"
		aria-label={binding.state.names_choose}
		accept={binding.state.accept || undefined}
		name={binding.state.name || undefined}
		form={binding.state.form || undefined}
		multiple={binding.state.multiple}
		required={binding.state.required}
		disabled={binding.state.disabled}
	/>
	<div class="so-file-upload__dropzone">
		<button class="so-file-upload__choose" type="button" aria-label={binding.state.names_choose} disabled={binding.state.disabled}>
			<span class="so-file-upload__symbol" aria-hidden="true">
				<Icon embedded="file-upload.upload-icon" tag={uploadIcon} />
			</span>
		</button>
		<div class="so-file-upload__prompt">
			{binding.state.names_drop}{' '}
			<button class="so-file-upload__browse" type="button" disabled={binding.state.disabled}>{binding.state.names_browse}</button>
		</div>
		<div class="so-file-upload__hint">{binding.state.names_hint}</div>
	</div>
	<div class="so-file-upload__message" role="status">{binding.state.names_message}</div>
	{#if binding.state.names_rows?.length}
		<ul class="so-file-upload__list" role="list">
			{#each binding.state.names_rows as row (row.id)}
				<li class="so-file-upload__item">
					<div class="so-file-upload__preview" aria-hidden="true">
						{#if binding.state.native_previews?.[row.id]}
							<img src={binding.state.native_previews[row.id]} alt="" />
						{:else}
							<span>{row.extension}</span>
						{/if}
					</div>
					<div class="so-file-upload__details">
						<bdi>{row.file.name}</bdi>
						<span class="so-file-upload__size">{row.sizeText}</span>
					</div>
					<Button
						embedded="file-upload.remove"
						class="so-file-upload__remove"
						type="button"
						data-file-id={row.id}
						aria-label={row.removeLabel}
						disabled={binding.state.disabled}
					>
						<Icon embedded="file-upload.remove-icon" tag={removeIcon} />
					</Button>
					{#if props['item-progress']}
						<div class="so-file-upload__progress">
							{@render props['item-progress']({ file: row.file, id: row.id })}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</Dynamic>
