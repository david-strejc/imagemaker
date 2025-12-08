import { createApp } from './app.js'
import { config } from './config/env.js'

const start = async () => {
  try {
    const app = await createApp()
    app.listen(config.port, () => {
      console.log(`Server running on http://localhost:${config.port}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

start()
