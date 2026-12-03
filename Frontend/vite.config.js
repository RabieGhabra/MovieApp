
import react from '@vitejs/plugin-react'
import { defineConfig, createLogger } from 'vite'

const logger = createLogger()
const originalInfo = logger.info

logger.info = (msg, options) => {
  if (
    msg.includes('hmr update') ||
    msg.includes('page reload')
  ) {
    return
  }

  originalInfo(msg, options)
}

export default defineConfig({
  base: '/MovieApp/',
  plugins: [react()],
  customLogger: logger,
})
