---
'@soxa-ui/setup': minor
'@soxa-ui/vue': minor
'@soxa-ui/react': minor
'@soxa-ui/solid': minor
'@soxa-ui/svelte': minor
'@soxa-ui/angular': minor
'@soxa-ui/webc': minor
---

Export the setup, base and template layers of Button, Accordion and AccordionItem from each adapter's ./authoring entry, so authors can combine a Soxa setup with own markup or own setup with the Soxa markup.

Accordion authors can supply collection adapter extensions through the setup options on every adapter. The setup installs them after the built-ins and supplies the framework elevator.
