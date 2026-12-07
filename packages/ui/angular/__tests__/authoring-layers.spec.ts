/**
 * Layers of ready components from `@soxa-ui/angular/authoring`: a component
 * class extends the generated surface, passes the Soxa setup and root spec to
 * `super`, and brings its own template.
 */

import { describe, it, expect } from 'vitest'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import { TButton } from '@soxa-ui/core'
import { requestPaginationPage, submitPaginationPage } from '@soxa-ui/plugins'
import { ButtonDescriptor } from '@soxa-ui/setup'
import type { IAccordion, IAccordionItem, IButton, IPagination } from '@soxa-ui/core'
import {
	AttributesDirective,
	RoleIconDirective,
	SlotDirective,
	TButtonComponent,
	TIconComponent,
	TInputComponent,
	TPopoverComponent,
} from '@soxa-ui/angular'
import {
	TAccordionItemSurface,
	TAccordionSurface,
	TButtonSurface,
	TPaginationSurface,
	paginationTemplate,
	paginationTemplateImports,
	setupPagination,
	provideElevator,
	setupAccordion,
	setupAccordionItem,
	setupButton,
	buttonTemplate,
	createAngularAdapterContext,
	useAdapter,
} from '@soxa-ui/angular/authoring'
import { find, findIn, mountHost } from './mount'

@Component({
	selector: 'button[own-setup-button]',
	imports: [NgTemplateOutlet],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: buttonTemplate,
})
class OwnSetupButton extends TButtonSurface<IButton> {
	constructor() {
		super(
			(ctrl, props) =>
				useAdapter(
					createAngularAdapterContext(ButtonDescriptor(), {
						ctrl: ctrl ?? new TButton({ text: 'Own model' }),
						props,
					}),
				),
			{ strategy: 'host' },
		)
	}
}

@Component({
	selector: 'probe-authoring-own-setup',
	imports: [OwnSetupButton],
	template: `<button own-setup-button [text]="text()" [disabled]="disabled()"></button>`,
})
class OwnSetupHost {
	readonly text = signal('Save')
	readonly disabled = signal(false)
}

it('reuses the published Button template with an own setup', () => {
	const fixture = mountHost(OwnSetupHost)
	const root = findIn(fixture, 'button', HTMLButtonElement)
	expect(find(root, '.so-button__text', HTMLElement).textContent).toBe('Save')
	fixture.componentInstance.text.set('Saved')
	fixture.componentInstance.disabled.set(true)
	fixture.detectChanges()
	expect(find(root, '.so-button__text', HTMLElement).textContent).toBe('Saved')
	expect(root.disabled).toBe(true)
})

@Component({
	selector: 'button[own-button]',
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `<em class="own-text">{{ state()['text'] }}</em>`,
})
class OwnButton extends TButtonSurface<IButton> {
	constructor() {
		super(setupButton, { strategy: 'host' })
	}
}

@Component({
	standalone: true,
	imports: [OwnButton],
	template: `<button own-button [text]="text()" size="xl" [disabled]="disabled()"></button>`,
})
class ButtonHost {
	readonly text = signal('Save')
	readonly disabled = signal(false)
}

/** Sections find the collection through the owner's elevator layer. */
@Component({
	selector: 'div[own-accordion]',
	providers: [provideElevator()],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `<ng-content />`,
})
class OwnAccordion extends TAccordionSurface<IAccordion> {
	constructor() {
		super((ctrl, inputs) => setupAccordion(ctrl, inputs, this.engine), {
			strategy: 'host',
			sets: ['attrs'],
		})
	}
}

@Component({
	selector: 'section[own-accordion-item]',
	imports: [AttributesDirective],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `<button
			#control
			type="button"
			class="own-header"
			[so-attributes]="state()['aria']"
			(click)="facade()?.context?.adapters.selection.toggle()"
		>
			{{ state()['text'] }}
		</button>
		<div class="own-panel" [so-attributes]="state()['contentAria']"><ng-content /></div>`,
})
class OwnAccordionItem extends TAccordionItemSurface<IAccordionItem> {
	constructor() {
		super(setupAccordionItem, {
			strategy: 'host',
			sets: ['attrs', 'dataset'],
			control: true,
			order: 'order',
		})
	}
}

@Component({
	standalone: true,
	imports: [OwnAccordion, OwnAccordionItem],
	template: `<div own-accordion>
		<section own-accordion-item value="a" text="A">Panel A</section>
		<section own-accordion-item value="b" text="B">Panel B</section>
	</div>`,
})
class AccordionHost {}

describe('own template over setupButton', () => {
	it('renders the root with Soxa classes and follows inputs', () => {
		const fixture = mountHost(ButtonHost)
		const root = findIn(fixture, 'button', HTMLButtonElement)

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['so-button', 'so-button--size-xl']),
		)
		expect(find(root, '.own-text', HTMLElement).textContent).toBe('Save')

		fixture.componentInstance.text.set('Saved')
		fixture.componentInstance.disabled.set(true)
		fixture.detectChanges()

		expect(find(root, '.own-text', HTMLElement).textContent).toBe('Saved')
		expect(root.hasAttribute('disabled')).toBe(true)
	})
})

describe('own Accordion template over setupAccordion and setupAccordionItem', () => {
	it('the header toggles its section through the collection', () => {
		const fixture = mountHost(AccordionHost)
		const root = findIn(fixture, 'div', HTMLDivElement)
		const headers = () => [...root.querySelectorAll('.own-header')]
		const click = (index: number) => {
			const header = headers()[index]

			if (!(header instanceof HTMLElement)) throw new Error('no header')

			header.click()
			fixture.detectChanges()
		}

		expect(root.classList.contains('so-accordion')).toBe(true)
		expect(headers()[0].getAttribute('aria-expanded')).toBe('false')

		click(0)

		expect(headers()[0].getAttribute('aria-expanded')).toBe('true')
		expect(headers()[0].getAttribute('aria-controls')).toBe(
			root.querySelectorAll('.own-panel')[0].id,
		)

		// Single mode by default: opening the second section closes the first
		click(1)

		expect(headers()[0].getAttribute('aria-expanded')).toBe('false')
		expect(headers()[1].getAttribute('aria-expanded')).toBe('true')
	})
})

@Component({
	selector: 'nav[own-pagination]',
	imports: [
		NgTemplateOutlet,
		AttributesDirective,
		RoleIconDirective,
		SlotDirective,
		TButtonComponent,
		TIconComponent,
		TInputComponent,
		TPopoverComponent,
		...paginationTemplateImports,
	],
	providers: [provideElevator()],
	template: paginationTemplate,
})
class OwnPagination extends TPaginationSurface<IPagination> {
	protected readonly requestPaginationPage = requestPaginationPage
	protected readonly submitPaginationPage = submitPaginationPage

	constructor() {
		super((ctrl, props) => setupPagination(ctrl, props, this.engine), { strategy: 'host' })
	}
}

@Component({
	imports: [OwnPagination],
	template: `<nav own-pagination [total]="40" [value]="page()"></nav>`,
})
class PaginationHost {
	readonly page = signal(1)
}

it('renders internal page buttons in the published Pagination template', () => {
	const fixture = mountHost(PaginationHost)
	const root = findIn(fixture, 'nav', HTMLElement)

	expect(find(root, '[aria-current="page"]', HTMLButtonElement).textContent?.trim()).toBe('1')
	fixture.componentInstance.page.set(2)
	fixture.detectChanges()
	expect(find(root, '[aria-current="page"]', HTMLButtonElement).textContent?.trim()).toBe('2')
})
