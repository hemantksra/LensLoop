import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Small Vite dev-server plugin that updates public/users.csv when a new user registers.
function usersCsvPlugin() {
  return {
    name: 'users-csv-updater',
    configureServer(server) {
      server.middlewares.use('/api/update-users-csv', (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }

        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          try {
            const { csv } = JSON.parse(body)
            const csvPath = path.resolve(process.cwd(), 'public', 'users.csv')
            fs.writeFileSync(csvPath, csv, 'utf8')
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ success: true }))
          } catch (error) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ success: false, error: error.message }))
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), usersCsvPlugin()],
})
