import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        plugins: [
            react(),
            tsconfigPaths(),
            nodePolyfills({
                globals: {
                    Buffer: true,
                    global: true,
                    process: true,
                },
            }),
        ],
        server: {
            port: 3000,
            open: true,
        },
        build: {
            outDir: 'build',
        },
        resolve: {
            alias: {
                'src': '/src',
                'buffer': 'buffer/',
            },
        },
        define: {
            'process.env': JSON.stringify(env),
        },
    };
});
