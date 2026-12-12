import {bindings, defineConfig} from 'cf/config'

export default defineConfig({
  worker: {
    name: 'tuspe',
    compatibilityDate: '2026-12-10',
    compatibilityFlags: ['nodejs_compat'],
    domains: ['tuspe.com'],
    env: {
      ASSETS: bindings.assets(),
      API: bindings.worker({worker: 'sports', exportName: 'Internal'})
    },
    observability: {enabled: false},
    placement: {mode: 'smart'},
    workersDev: false,
    previewUrls: false
  }
})
