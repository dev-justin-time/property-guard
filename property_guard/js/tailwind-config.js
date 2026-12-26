/* PropertyGuard Tailwind Theme Config
   Shared theme tokens for all pages. Load after the Tailwind CDN script. */
tailwind.config = {
    theme: {
        extend: {
            colors: {
                'dark': {
                    900: '#0a0a0a',
                    800: '#1a1a1a',
                    700: '#2a2a2a',
                    600: '#3a3a3a'
                },
                'gold': {
                    light: '#f4e4c1',
                    DEFAULT: '#d4af37',
                    dark: '#b8941f',
                    metallic: 'linear-gradient(135deg, #f4e4c1 0%, #d4af37 50%, #b8941f 100%)'
                }
            }
        }
    }
};
