import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Small Vite dev-server plugin that updates public/users.csv and saves uploaded photos to public/photos/.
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

      server.middlewares.use('/api/save-photo', (req, res, next) => {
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
            const { imageData, userId } = JSON.parse(body)
            const base64Data = imageData.split(',')[1]
            if (!base64Data) {
              throw new Error('Invalid image data.')
            }

            const photosDir = path.resolve(process.cwd(), 'public', 'photos')
            fs.mkdirSync(photosDir, { recursive: true })

            const safeUserId = String(userId || 'user').replace(/[^a-zA-Z0-9_-]/g, '')
            const fileName = `photo_${safeUserId}_${Date.now()}.jpg`
            const filePath = path.join(photosDir, fileName)

            fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'))

            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ success: true, imagePath: `/photos/${fileName}` }))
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
