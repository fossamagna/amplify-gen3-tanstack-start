import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { nitro } from 'nitro/vite';
import viteReact from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [
    tanstackStart(),
    // 本番ビルド時のみ Nitro で Node.js サーバー（.output/server/index.mjs）を生成する。
    // dev では TanStack Start 自身の SSR を使う。
    ...(command === 'build' ? [nitro({ preset: 'node-server', plugins: ['./server/plugins/request-log.ts'] })] : []),
    viteReact(),
  ],
}));
