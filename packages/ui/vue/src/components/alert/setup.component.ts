import { AlertDescriptor } from '@soxa-ui/setup'
import {
	useAdapter,
	useExpose,
	extendBinding,
	roleIcon,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseAlert, { type AlertProps } from './base.component'

export function useSetupAlert(props: AlertProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(AlertDescriptor(), { ctrl: props.ctrl, props })

	return extendBinding(useAdapter(adapter, props, emit), {
		alert: adapter.instance,
		closeIconTag: roleIcon('close'),
	})
}

export default {
	name: '_Alert',
	extends: BaseAlert,
	expose: useExpose(),

	setup(props: AlertProps, context: SetupContext) {
		return useSetupAlert(props, context)
	},
}
