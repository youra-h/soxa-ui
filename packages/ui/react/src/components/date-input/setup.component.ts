import { DateInputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { DateInputProps } from './base.component'

/** Поле формы `Field` над полем: ошибку и ссылки на части поле берёт от него лифтом. */
export function useSetupDateInput(props: DateInputProps) {
	const binding = useComponent(
		(create, elevator) =>
			create(DateInputDescriptor(), { ctrl: props.ctrl, props }).use(TFieldControlExtension, {
				elevator,
			}),
		props,
	)
	const clear = useClickAction((event) => {
		event.stopPropagation()
		binding.ctrl.clear()
	})

	return { ...binding, clear }
}
