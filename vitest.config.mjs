import { defineConfig } from 'vitest/config'

// Nothing under test may import perun-core, as its bundle throws on import in Node. A test that needs it should
// alias the specifier to a stub, as perun-atlas does.
export default defineConfig({
  test: {
    include: ['test/**/*.test.js'],
    environment: 'node',
    // The cache would live under node_modules/, which the pipeline deletes before every install.
    fsModuleCache: false,
  },
})
