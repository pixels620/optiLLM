import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'OptiLLM API is running successfully!',
  })
})

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    service: 'OptiLLM Backend',
  })
})

const PORT = Number(process.env.PORT) || 5000

app.listen(PORT, () => {
  console.log(`OptiLLM server running at http://localhost:${PORT}`)
})
