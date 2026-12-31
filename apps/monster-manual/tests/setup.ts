import { config } from '@vue/test-utils'
import { sanitizerPlugin } from '@/utils/sanitizeHtml'

// Components are mounted without main.ts, which installs this plugin in the application.
config.global.plugins.push(sanitizerPlugin)
