import type { ElementType, ReactElement } from 'react'
import { NativeInput, toAriaProps, toRootProps } from '../../adapter'
import { useSetupPinInput } from './setup.component'
import type { PinInputProps } from './base.component'

export function PinInput(props: PinInputProps): ReactElement | null {
	return renderPinInput(useSetupPinInput(props))
}

export type TPinInputBinding = Pick<
	ReturnType<typeof useSetupPinInput>,
	'ref' | 'state' | 'forwardProps'
>

export function renderPinInput({
	ref,
	state,
	forwardProps,
}: TPinInputBinding): ReactElement | null {
	if (!state.rendered) return null

	const Tag = state.tag as ElementType

	return (
		<Tag {...toRootProps(ref, state, [state.attrs, state.aria, state.dataset], forwardProps)}>
			{state.pin_fields?.map((field, position) =>
				field.index < 0 ? (
					<span
						key={position}
						className="so-pin-input__separator"
						{...toAriaProps(field.attrs)}
					>
						{field.literal}
					</span>
				) : (
					<NativeInput
						key={position}
						className="so-pin-input__cell"
						{...toAriaProps(field.attrs)}
						disabled={field.disabled}
						readOnly={field.readonly}
						required={field.required}
						live={{ value: field.value }}
					/>
				),
			)}
			<input
				type="hidden"
				name={state.name}
				value={state.text}
				disabled={state.disabled}
				form={state.form || undefined}
			/>
		</Tag>
	)
}
