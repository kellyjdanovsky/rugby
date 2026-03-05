/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: 'var(--color-primary)',
                    dark: 'var(--color-primary-dark)',
                    light: 'var(--color-primary-light)',
                },
                secondary: {
                    DEFAULT: 'var(--color-secondary)',
                    dark: 'var(--color-secondary-dark)',
                    light: 'var(--color-secondary-light)',
                },
                warning: 'var(--color-warning)',
                error: 'var(--color-error)',
                background: 'var(--color-bg-base)',
                surface: 'var(--color-bg-card)',
                muted: 'var(--color-text-muted)',
            },
            fontFamily: {
                sans: ['var(--font-body)', 'sans-serif'],
                heading: ['var(--font-heading)', 'sans-serif'],
                mono: ['var(--font-mono)', 'monospace'],
            }
        },
    },
    plugins: [],
}
