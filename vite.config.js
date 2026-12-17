import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

// Hovereffekter bara på dator (768 px och bredare). På mobil finns ingen hover,
// så varje :hover-regel flyttas in i @media (min-width: 768px) när sajten byggs.
const hoverDesktopOnly = () => ({
  postcssPlugin: 'hover-desktop-only',
  Once(root, { AtRule }) {
    const rules = []
    root.walkRules((rule) => {
      if (!rule.selector.includes(':hover')) return
      if (rule.parent?.type === 'atrule' && /keyframes/.test(rule.parent.name)) return
      rules.push(rule)
    })
    for (const rule of rules) {
      const hover = rule.selectors.filter((s) => s.includes(':hover'))
      const rest = rule.selectors.filter((s) => !s.includes(':hover'))
      const media = new AtRule({ name: 'media', params: '(min-width: 768px)' })
      media.append(rule.clone({ selectors: hover }))
      rule.after(media)
      if (rest.length) rule.selectors = rest
      else rule.remove()
    }
  },
})
hoverDesktopOnly.postcss = true

export default defineConfig({
  plugins: [
    tanstackRouter({ target: 'react', disableTypes: true, generatedRouteTree: './src/routeTree.gen.js' }),
    react(),
  ],
  css: { postcss: { plugins: [hoverDesktopOnly()] } },
})
