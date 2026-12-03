import {defineEnvVars} from '@sveltejs/kit/env'

export const variables = defineEnvVars({
  PRIVATE_CF_SECRET: {static: true},
  PUBLIC_CF_KEY: {public: true, static: true}
})
