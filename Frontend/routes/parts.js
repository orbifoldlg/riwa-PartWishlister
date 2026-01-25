import express from 'express'
import { db } from '../db.js'
import { authenticate } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/', authenticate, async (req, res) => {
  const { part_name, category, price } = req.body

  await db.query('INSERT INTO parts (id_user, part_name, category, price) VALUES (?, ?, ?, ?)', [
    req.userId,
    part_name,
    category,
    price,
  ])

  res.json({ success: true })
})

router.get('/', authenticate, async (req, res) => {
  const [parts] = await db.query('SELECT * FROM parts WHERE user_id = ?', [req.userId])

  res.json(parts)
})

export default router
