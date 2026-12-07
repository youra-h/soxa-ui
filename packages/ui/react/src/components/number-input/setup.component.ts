import { NumberInputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { NumberInputProps } from './base.component'

/** Поле формы `Field` над полем: ошибку и ссылки на части поле берёт от него лифтом. */
export function useSetupNumberInput(props: NumberInputProps) {
	const binding = useComponent(
		(create, elevator) =>
			create(NumberInputDescriptor(), { ctrl: props.ctrl, props }).use(
				TFieldControlExtension,
				{ elevator },
			),
		props,
	)
	const clear = useClickAction((event) => {
		event.stopPropagation()
		binding.ctrl.clear()
	})

	return { ...binding, clear }
}
