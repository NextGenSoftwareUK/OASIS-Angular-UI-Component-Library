import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Angular decorators are TypeScript "experimentalDecorators", as in an Angular CLI project.
  oxc: { decorator: { legacy: true } },
  test: { include: ['test/**/*.test.ts'] }
});
