import DOMPurify from 'dompurify'
import type { App } from 'vue'

/** Formatting allowed in monster text. Imported JSON is untrusted, so everything else is removed. */
const TEXT_POLICY = {
  ALLOWED_TAGS: ['strong', 'b', 'em', 'i', 'br', 'p', 'span', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
  ALLOWED_ATTR: ['class', 'aria-label'],
}

/** For v-html bindings. */
export const safeHtml = (html: unknown): string => DOMPurify.sanitize(String(html ?? ''), TEXT_POLICY)

/** For the off-screen pages rendered into PDFs, which need inline styles but never active content. */
export const safeDocument = (html: string): string => DOMPurify.sanitize(html, { FORBID_TAGS: ['style', 'form', 'input', 'iframe'] })

/** Makes $safeHtml available in every template. */
export const sanitizerPlugin = { install: (app: App) => { app.config.globalProperties.$safeHtml = safeHtml } }

declare module 'vue' {
  interface ComponentCustomProperties {
    $safeHtml: (html: unknown) => string
  }
}
