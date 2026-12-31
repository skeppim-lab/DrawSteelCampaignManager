import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import pluginVue from 'eslint-plugin-vue'

export default defineConfigWithVueTs(
  { name: 'app/ignored', ignores: ['src/data/monsters-bundle.js'] },
  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
  skipFormatting,
  // Upstream components are written in plain JavaScript.
  { name: 'app/javascript-components', rules: { 'vue/block-lang': 'off' } },
  { name: 'app/page-components', files: ['src/views/**/*.vue'], rules: { 'vue/multi-word-component-names': 'off' } },
)
