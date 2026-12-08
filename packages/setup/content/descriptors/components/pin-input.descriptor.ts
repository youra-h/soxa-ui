/**
 * PinInput declares positional code entry and its shared DOM interaction plugin.
 */
import { defineComponent, defineDescriptor, definePlugin } from '../../../protected/define'
import { TPinInput } from '@soxa-ui/core'
import { TPinInputPlugin, fieldOf } from '@soxa-ui/plugins'
import { ActionPluginDescriptor } from '../plugins'
import { InputControlDescriptor } from './input-control.descriptor'

const PinInputPluginDescriptor = definePlugin({
	ctor: TPinInputPlugin,
	namespace: 'pin',
	contribution: {
		props: { fields: { type: Array, protected: true, triggers: ['create', 'change:fields'] } },
	},
})

export const PinInputDescriptor = defineDescriptor(() =>
	defineComponent({
		ctor: TPinInput,
		extends: InputControlDescriptor(),
		contribution: {
			props: {
				value: { type: Array },
				length: { type: Number, triggers: ['change:length'] },
				characters: { type: String, triggers: ['change:characters'] },
				mask: { type: String, triggers: ['change:mask'] },
				masked: { type: Boolean, triggers: ['change:masked'] },
				otp: { type: Boolean, triggers: ['change:otp'] },
				placeholder: { type: String, triggers: ['change:placeholder'] },
				form: { type: String, triggers: ['change:form'] },
				text: {
					type: String,
					protected: true,
					triggers: ['change:value', 'change:length', 'change:mask', 'change:characters'],
				},
			},
			events: [
				'complete',
				'change:length',
				'change:characters',
				'change:mask',
				'change:masked',
				'change:otp',
				'change:placeholder',
				'change:form',
			],
		},
		plugins: [ActionPluginDescriptor.with({ focusTarget: fieldOf }), PinInputPluginDescriptor],
	}),
)
