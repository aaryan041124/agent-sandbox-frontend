/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 4200,
    // Same as the Angular app's proxy.conf.json: the Spring Boot API runs on 8080
    proxy: { '/api': { target: 'http://localhost:8080', secure: false } },
  },
  preview: { port: 4200, proxy: { '/api': { target: 'http://localhost:8080', secure: false } } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
});
