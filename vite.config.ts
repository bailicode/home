import { fileURLToPath, URL } from 'node:url';
import yaml from 'js-yaml';
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';

function yamlPlugin(): Plugin {
  return {
    name: 'baili-yaml-loader',
    transform(code, id) {
      if (!/\.ya?ml$/i.test(id)) return null;
      const parsed = yaml.load(code);
      return {
        code: `export default ${JSON.stringify(parsed)};`,
        map: null,
      };
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [vue(), yamlPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
});
