import { Button, Input } from '@soxa-ui/vue'
import AppButton from './AppButton.vue'
import AppInput from './AppInput.vue'

// Check the adapter's actual event and slot types even when payloads or scopes are permissive.
type Surface = { $props: unknown; $emit: unknown; $slots: unknown }
type Contract<T extends new (...args: never[]) => Surface> = [
	InstanceType<T>['$props'],
	InstanceType<T>['$emit'],
	InstanceType<T>['$slots'],
]
type Equal<X, Y> =
	(<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false
type Check<T extends true> = T

export type InputContract = Check<Equal<Contract<typeof Input>, Contract<typeof AppInput>>>
export type ButtonContract = Check<Equal<Contract<typeof Button>, Contract<typeof AppButton>>>
