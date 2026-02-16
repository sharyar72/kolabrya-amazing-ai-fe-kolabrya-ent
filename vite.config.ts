import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        plugins: [react(), tsconfigPaths()],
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
            },
        },
        define: {
            'process.env': env,
            'global': 'window',
            'Buffer': 'window.Buffer || []',
        },
    };
});
