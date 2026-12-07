import { DatePickerDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import { useClickAction, useComponent, useRootElement } from '../../adapter'
import type { DatePickerProps } from './base.component'

/**
 * The calendar and its engine are core instances of the current assembly; the
 * markup hands them over whole and reads a mode's fields from the instance in
 * that mode's branch — the core creates a field when its mode needs it:
 * AGENTS.md (React), «Пересобранный инстанс и `key`».
 */
export function useSetupDatePicker(props: DatePickerProps) {
	const binding = useComponent(
		(create, elevator) =>
			create(DatePickerDescriptor(), { ctrl: props.ctrl, props }).use(
				TFieldControlExtension,
				{ elevator },
			),
		props,
	)
	const ctrl = binding.ctrl
	const clearValue = useClickAction((event) => {
		// Stopped at the button: the root of a select-only Select would open the panel
		event.stopPropagation()
		ctrl.clear()
	})
	const cancel = useClickAction(() => {
		ctrl.open = false
	})
	const confirm = useClickAction(() => ctrl.confirm())

	return {
		...binding,
		clearValue,
		cancel,
		confirm,

		rootElement: useRootElement(binding.root),
		calendar: ctrl.calendar,
		engine: ctrl.engine,
	}
}
