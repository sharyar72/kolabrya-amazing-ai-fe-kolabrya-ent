import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react(), tsconfigPaths()],
    server: {
        port: 3000, // Match CRA default port
        open: true,
    },
    build: {
        outDir: 'build', // Match CRA default output directory
    },
    resolve: {
        alias: {
            'src': '/src',
        },
    },
});
