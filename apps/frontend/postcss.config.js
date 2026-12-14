module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    // PostCSS RTL for logical properties
    'postcss-rtl': {
      // Only apply to specific selectors
      // We use Tailwind's rtl: variant instead
    },
    // CSS nesting (native in modern browsers, but for compatibility)
    'postcss-nested': {},
    // Custom properties fallback
    'postcss-custom-properties': {
      preserve: true,
    },
  },
};