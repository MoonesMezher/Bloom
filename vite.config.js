import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        babel({ presets: [reactCompilerPreset()] }),
        tailwindcss()
    ],
    build: {
        target: 'es2020',
        sourcemap: false,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules/@supabase')) return 'supabase'
                    if (id.includes('node_modules/react-router')) return 'router'
                    if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'react'
                    if (id.includes('node_modules/framer-motion')) return 'motion'
                },
            },
        },
    },
})