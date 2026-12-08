import type { ButtonProps, useToasts, TToastRender } from '@soxa-ui/react'

export type TPublicToastApi = [typeof useToasts, TToastRender]
export type TButtonText = Pick<ButtonProps, 'text'>
export const validButtonText: TButtonText = { text: 'Save' }
// @ts-expect-error Component props retain their value types in the installed package.
export const invalidButtonText: TButtonText = { text: 42 }

// @ts-expect-error Adapter assembly is not an application API.
import type { useAdapter } from '@soxa-ui/react'
export type TAssemblyMustStayPrivate = typeof useAdapter

// @ts-expect-error No public internal entry point is provided.
import type { useAdapter as internalAdapter } from '@soxa-ui/react/internal'
export type TInternalMustStayPrivate = typeof internalAdapter

import type * as PinInputAuthoring from '@soxa-ui/react/authoring'

export type TPinInputAuthoringApi = [
	typeof PinInputAuthoring.useSetupPinInput,
	typeof PinInputAuthoring.renderPinInput,
	PinInputAuthoring.PinInputProps,
	PinInputAuthoring.TPinInputBinding,
]
