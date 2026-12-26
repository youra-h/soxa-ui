import { SwitchDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import { controllerOptions, useComponent } from '../../adapter'
import type { SwitchProps } from './base.component'

/** Поле формы `Field` над переключателем: ошибку и ссылки на части берёт от него лифтом. */
export function useSetupSwitch(props: SwitchProps) {
	return useComponent(
		(create, elevator) =>
			create(SwitchDescriptor(), controllerOptions(props)).use(TFieldControlExtension, {
				elevator,
			}),
		props,
	)
}
