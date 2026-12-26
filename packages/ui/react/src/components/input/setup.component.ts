import { InputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import { controllerOptions, useClickAction, useComponent } from '../../adapter'
import type { InputProps } from './base.component'

/** Поле формы `Field` над полем: ошибку и ссылки на части поле берёт от него лифтом. */
export function useSetupInput(props: InputProps) {
	const binding = useComponent(
		(create, elevator) =>
			create(InputDescriptor(), controllerOptions(props)).use(TFieldControlExtension, {
				elevator,
			}),
		props,
	)
	const clear = useClickAction((event) => {
		// Stopped at the button: the root of a select-only Select would open the panel
		event.stopPropagation()
		binding.ctrl.clear()
	})

	return { ...binding, clear }
}
