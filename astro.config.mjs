import { defineConfig } from 'astro/config';
export default defineConfig({ output: 'static', site: process.env.SITE_URL || 'https://raghuram2005.github.io', base: '/PortfolioWebsite', trailingSlash: 'always' });
