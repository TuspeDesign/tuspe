import adapter from '@sveltejs/adapter-cloudflare'
import {sveltekit} from '@sveltejs/kit/vite'
import {defineConfig} from 'vite'
import tailwindcss from '@tailwindcss/vite'

// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
export const compilerOptions = {
  runes: ({filename}: {filename: string}) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
}

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),
      compilerOptions
    }),
    tailwindcss()
  ]
})
