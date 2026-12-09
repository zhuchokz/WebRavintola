import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      '/api':
        'https://sushimania-d5eye3bcg4ewaca2.denmarkeast-01.azurewebsites.net/',
      '/img': 'https://sushimania-seven.vercel.app/',
      '/uploads': 'https://sushimania-seven.vercel.app/',
    },
  },
});
