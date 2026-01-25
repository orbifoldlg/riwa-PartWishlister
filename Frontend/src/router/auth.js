import express from 'express'
import bcrypt from 'bcrypt'
import { db } from '../db.js' // your MySQL connection

const router = express.Router()

// REGISTER
router.post('/register', async (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' })
  }

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Insert into your table `useri` (with columns `username` and `password`)
    await db.query('INSERT INTO useri (username, password) VALUES (?, ?)', [
      username,
      hashedPassword,
    ])

    res.json({ success: true, message: 'User registered successfully!' })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ message: 'Username already exists' })
    } else {
      console.error(err)
      res.status(500).json({ message: 'Server error' })
    }
  }
})

export default router
