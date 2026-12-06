/** Angular adapter building blocks for components authored outside Soxa UI. */
export {
	ɵcreateAngularAdapterContext as createAngularAdapterContext,
	ɵjoinBindings as joinBindings,
	ɵTComponentBase as TComponentBase,
	ɵuseAdapter as useAdapter,
	ɵuseCollectionAdapter as useCollectionAdapter,
	type ɵTBinding as TBinding,
	type ɵTBindingState as TBindingState,
	type ɵTCollectionBinding as TCollectionBinding,
	type ɵTInputValue as TInputValue,
	type ɵTModelEmitter as TModelEmitter,
	type ɵTOutputEmitter as TOutputEmitter,
	type ɵTOutputOf as TOutputOf,
	type ɵTRootSet as TRootSet,
	type ɵTRootSpec as TRootSpec,
	type ɵTRootTeleport as TRootTeleport,
	type ɵTSetup as TSetup,
	type ɵTTemplateRef as TTemplateRef,
	ɵSubtreeDirective,
	ɵTButtonSurface as TButtonSurface,
	ɵprovideElevator as provideElevator,
} from '@soxa-ui/angular'

/**
 * Layers of ready components: the surface is the base class with the inputs
 * and outputs, `setup*` wires the model. A component class extends the
 * surface, passes the setup and the root spec of the ready component to
 * `super`, and brings its own `template`. A collection owner also lists
 * `provideElevator()` in its providers, so its items find the collection.
 */
export {
	ɵsetupButton as setupButton,
	ɵTAccordionSurface as TAccordionSurface,
	ɵsetupAccordion as setupAccordion,
	ɵTAccordionItemSurface as TAccordionItemSurface,
	ɵsetupAccordionItem as setupAccordionItem,
} from '@soxa-ui/angular'

export {
	ɵbuttonTemplate as buttonTemplate,
	ɵaccordionTemplate as accordionTemplate,
	ɵaccordionItemTemplate as accordionItemTemplate,
} from '@soxa-ui/angular'
