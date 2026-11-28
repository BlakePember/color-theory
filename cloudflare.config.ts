import { defineConfig } from 'cf/config';

export default defineConfig({
  accountId: '2a17113e446227ba41f65e35e4669266',
  worker: {
    name: 'mens-style-blueprint',
    compatibilityDate: '2026-11-28',
    workersDev: true,
    domains: ['fashion.blakepember.net'],
    assets: {
      notFoundHandling: 'single-page-application',
    },
    observability: {
      enabled: true,
    },
  },
});
