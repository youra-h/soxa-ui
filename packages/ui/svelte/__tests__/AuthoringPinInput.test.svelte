<script lang="ts">
	import {
		PinInputTemplate,
		setupPinInput,
		type PinInputProps,
		type TPinInputBinding,
	} from '../src/authoring'

	let { ref = $bindable(), ...props }: PinInputProps = $props()
	const mountId = $props.id()
	const binding: TPinInputBinding = setupPinInput(() => props, mountId, (node) => (ref = node))
</script>

<PinInputTemplate {binding} {props} />
