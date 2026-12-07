import { FileUploadDescriptor, hasIcon } from '@soxa-ui/setup'
import {
	useAdapter,
	useExpose,
	createVueAdapterContext,
	extendBinding,
	roleIcon,
	type SetupContext,
} from '../../adapter'
import BaseFileUpload, { type FileUploadProps } from './base.component'

export function useSetupFileUpload(props: FileUploadProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(FileUploadDescriptor(), { ctrl: props.ctrl, props })

	return extendBinding(useAdapter(adapter, props, emit), {
		uploadIcon: roleIcon(hasIcon('upload') ? 'upload' : 'arrowUpward'),
		removeIcon: roleIcon('close'),
	})
}

export default {
	name: '_FileUpload',
	extends: BaseFileUpload,
	expose: useExpose(),
	setup(props: FileUploadProps, context: SetupContext) {
		return useSetupFileUpload(props, context)
	},
}
