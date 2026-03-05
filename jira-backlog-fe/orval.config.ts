import { defineConfig } from 'orval'

export default defineConfig({
  backlog: {
    input: './documents.json',
    output: {
      mode: 'tags-split',
      target: './src/api/',
      tsconfig: './tsconfig.json',
      client: 'react-query',
      httpClient: 'axios',
      override: {
        mutator: {
          path: './src/api/mutator/custom-instance.ts',
          name: 'customInstance',
        },
      },
    },
  },
})
