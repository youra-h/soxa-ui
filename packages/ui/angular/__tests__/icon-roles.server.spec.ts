import { Component, signal } from '@angular/core'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { TFileUploadComponent, TStepperComponent, TStepperItemComponent } from '@soxa-ui/angular'
import * as material from '@soxa-ui/icons-material'
import { resetIcons, useIcons, type TIconSource } from '@soxa-ui/setup'
import { find } from './mount'
import { hydrate, leavePage, loadPage, renderOnServer } from './server'

@Component({
	selector: 'icon-roles-page',
	imports: [TFileUploadComponent, TStepperComponent, TStepperItemComponent],
	template: `
		@for (id of groups(); track id) {
			<section [id]="id">
				<div so-file-upload [size]="size()"></div>
				<div so-stepper value="first" [size]="size()">
					<li so-stepper-item value="first" text="First"></li>
				</div>
			</section>
		}
	`,
})
class IconRolesPage {
	readonly groups = signal(['original'])
	readonly size = signal<'normal' | 'sm'>('normal')
}

const { upload, step, ...fallbackPack } = material
const { arrowUpward, arrowRight } = fallbackPack

beforeEach(() => resetIcons())

afterEach(() => {
	leavePage()
	resetIcons()
	useIcons(material)
})

function expectIcon(selector: string, source: TIconSource): SVGSVGElement {
	const svg = find(document, selector, SVGSVGElement)
	const expected = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
	expected.innerHTML = source.body

	expect(svg.getAttribute('viewBox')).toBe(source.viewBox)
	expect(svg.innerHTML).toBe(expected.innerHTML)

	return svg
}

function expectIcons(group: string, file: TIconSource, active: TIconSource) {
	return {
		file: expectIcon(`#${group} .so-file-upload__symbol svg`, file),
		active: expectIcon(`#${group} .so-stepper-item__step-icon`, active),
	}
}

async function mountPage(file: TIconSource, active: TIconSource) {
	loadPage(await renderOnServer(IconRolesPage))
	const server = expectIcons('original', file, active)

	const app = await hydrate(IconRolesPage)
	await app.whenStable()

	const client = expectIcons('original', file, active)
	expect(client.file).toBe(server.file)
	expect(client.active).toBe(server.active)

	return app
}

it('uses upload and step on the server and client when registered before rendering', async () => {
	useIcons(material)

	await mountPage(upload, step)
})

it('keeps the fallback arrows on existing instances and uses late roles on new ones', async () => {
	useIcons(fallbackPack)

	const app = await mountPage(arrowUpward, arrowRight)
	const page: unknown = app.components[0]?.instance

	if (!(page instanceof IconRolesPage)) throw new Error('Expected the icon roles page')

	useIcons({ upload, step })

	// Refresh the existing components alongside the new pair in the same application.
	page.size.set('sm')
	page.groups.set(['original', 'new'])
	await app.whenStable()

	expectIcons('original', arrowUpward, arrowRight)
	expectIcons('new', upload, step)
})
