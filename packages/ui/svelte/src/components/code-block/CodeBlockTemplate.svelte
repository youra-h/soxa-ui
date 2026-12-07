<script lang="ts">
	import type { ICodeBlockLine, TDatasetAttributes } from '@soxa-ui/core'
	import { Dynamic, toRootProps, clickAction, roleIcon } from '../../adapter'
	import { Tabs, TabsContent } from '../tabs'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { CodeBlockProps } from './base.component'
	import type { TCodeBlockBinding } from './setup.component'

	let { binding, props }: { binding: TCodeBlockBinding; props: CodeBlockProps } = $props()
	const copy = clickAction(() => binding.ctrl.copy())
	const COPY_ICON = roleIcon('copy')
</script>

{#snippet pre(lines: readonly ICodeBlockLine[], dataset: TDatasetAttributes | undefined)}
	<pre
		class="so-code-block__pre"
		role="region"
		{...binding.state.contentAttrs}
		{...binding.state.contentAria}
		style:max-height={binding.state.contentStyle?.['max-height']}
	><code class="so-code-block__code" {...dataset}>{#each lines as line (line.number)}<span
		class="so-code-block__line"
		{...line.dataset}
	>{#if binding.state.lineNumbers}<span class="so-code-block__gutter" aria-hidden="true">{line.number}</span>{/if}<span
		class="so-code-block__text"
	>{#if line.tokens}{#each line.tokens as token}<span {...token.dataset}>{token.text}</span>{/each}{:else}{line.text}{/if}</span></span>{/each}</code></pre>
{/snippet}

{#snippet action()}
	{#if binding.state.copyable}<Button
		tag="button"
		type="button"
		embedded="code-block.copy"
		class="so-code-block__copy"
		size={binding.state.size}
		aria-label={binding.state.names_copy}
		ctrl={binding.ctrl.copyButton}
		{@attach copy}
	>{#if props.copy}{@render props.copy()}{:else}<Icon embedded="code-block.copy-icon" tag={COPY_ICON} size={binding.state.size} />{/if}</Button>{/if}
{/snippet}

{#snippet toolbar()}
	{#if binding.state.displayTitle}{@render props['title-icon']?.()}{/if}
	{#if binding.state.displayTitle}<span class="so-code-block__title">{binding.state.displayTitle}</span>{/if}
	{@render action()}
{/snippet}

{#snippet content()}
	{#each binding.state.panels as panel (panel.value)}
		<TabsContent value={panel.value} embedded="code-block.panel" class="so-code-block__content">
			{@render pre(panel.lines, panel.dataset)}
		</TabsContent>
	{/each}
{/snippet}

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	{#if binding.state.displayTitle && !binding.state.tabbed}<div class="so-code-block__header">
		{@render props['title-icon']?.()}<span class="so-code-block__title">{binding.state.displayTitle}</span>{@render action()}
	</div>{/if}{#if binding.state.tabbed}<Tabs
		ctrl={binding.ctrl.tabs}
		engine={binding.ctrl.engine}
		trailing={toolbar}
		embedded="code-block.tabs"
		class="so-code-block__tabs"
		{content}
	/>{:else}<div class="so-code-block__content">{@render pre(binding.state.lines ?? [], binding.state.codeDataset)}{#if !binding.state.displayTitle}{@render action()}{/if}</div>{/if}<span class="so-code-block__status" role="status" aria-live="polite" aria-atomic="true">{binding.state.names_message}</span>
</Dynamic>
