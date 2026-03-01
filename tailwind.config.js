/** @type {import('tailwindcss').Config} */
module.exports = {
  // Content paths - tells Tailwind where to look for class usage
  content: [
    "./src/**/*.{html,ts}",  // Scan all HTML and TypeScript files
  ],
  theme: {
    extend: {
      // Custom colors matching our design
      colors: {
        'kanban-dark': '#1a1a2e',
        'kanban-header': '#4a4a5a',
        'kanban-column': '#c5cae9',
      },
    },
  },
  plugins: [],
}
