# Angular Accordion slot context

## Who is affected

Angular applications using declarative Accordion sections and component authors
using `accordionItemTemplate` from `@soxa-ui/angular/authoring`.

## Before

The header template received `text` and `selected`. The section instance was missing
from the template context. Projected content could use values from the parent.

## After

Existing projected content and header bindings continue to work. A template for
`header`, `arrow-icon`, `leading`, `trailing` or `default` can now read the section as
`item`. Import `SlotDirective` alongside the components when using slot templates.

```html
<div so-accordion>
  <div so-accordion-item text="Delivery" value="delivery">
    <ng-template slot="header" let-item="item" let-selected="selected">
      {{ item.text }} {{ selected ? '−' : '+' }}
    </ng-template>
  </div>
</div>
```

The bundled declarations of `TMenuSubmenuSurface` and `TTreeItemSurface` use the
original descriptor names in place of local import aliases. Their types and
consumer imports are unchanged.

## Verification

Compile the application with strict template checking. Expand the section and
confirm that its text remains visible and the selection marker changes. Existing
plain projected headers and panel content should render as before.
