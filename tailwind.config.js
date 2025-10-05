/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'custom-teal': '#008080',
                'custom-blue': '#0077cc',
                'glass-start': 'rgba(0, 128, 128, 0.4)',
                'glass-end': 'rgba(0, 119, 204, 0.3)',
                'border-light': 'rgba(255, 255, 255, 0.2)',
                },
            backdropBlur: {
                'xs': '2px',
                'sm': '4px',
                'md': '8px',
                'lg': '12px',
                'xl': '16px',
            }
            },
    },
    plugins: [],
}