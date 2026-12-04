import { bootstrapApplication } from '@angular/platform-browser'
import { useIcons, useTheme } from '@soxa-ui/setup'
import { arrowDown, arrowRight, arrowUpward, calendar, check, close } from '@soxa-ui/icons-material'
import oren from '@soxa-ui/theme-oren/setup'
import { appConfig } from './app/app.config'
import { App } from './app/app'

useIcons({
	arrowDown,
	arrowRight,
	arrowUpward,
	calendar,
	check,
	close,
})
useTheme(oren)

bootstrapApplication(App, appConfig).catch((error: unknown) => console.error(error))
