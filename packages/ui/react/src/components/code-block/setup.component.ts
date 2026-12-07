import { CodeBlockDescriptor } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { CodeBlockProps } from './base.component'
export function useSetupCodeBlock(props: CodeBlockProps) {
	const binding = useComponent(
		(create) => create(CodeBlockDescriptor(), { ctrl: props.ctrl, props }),
		props,
	)
	const copy = useClickAction(() => binding.ctrl.copy())

	return { ...binding, copy }
}
