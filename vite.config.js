import react from '@vitejs/plugin-react'

export default {
  plugins: [react()],
  base: './',
  clearScreen: false,
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
}
