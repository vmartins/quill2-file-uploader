import { defineConfig } from 'vite'
import path from 'path'

export default defineConfig({
    build: {
        emptyOutDir: true,
        minify: true,
        lib: {
            entry: path.resolve(__dirname, 'src/quill2-file-uploader.js'),
            name: 'quill2-file-uploader',
        },
        rollupOptions: {
            external: ['quill'],
            output: {
                globals: {
                    quill: 'Quill',
                },
                exports: 'named',
                preserveModules: false,
            },
        },
    },
})