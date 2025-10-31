import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { MongoClient, ObjectId } from 'mongodb'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 4000
const MONGO = process.env.MONGODB_URI || ''

let db = null
let historyColl = null
let inMemory = []

async function initDb() {
  if (!MONGO) return
  try {
    const client = new MongoClient(MONGO)
    await client.connect()
    db = client.db(process.env.MONGO_DB || 'calculator')
    historyColl = db.collection('history')
    console.log('Connected to MongoDB')
  } catch (err) {
    console.error('Mongo connection failed, falling back to memory', err)
    db = null
  }
}

app.get('/api/history', async (req, res) => {
  try {
    if (historyColl) {
      const docs = await historyColl.find().sort({ createdAt: -1 }).toArray()
      res.json(docs)
    } else {
      res.json(inMemory.slice().reverse())
    }
  } catch (err) { res.status(500).json({ error: String(err) }) }
})

app.post('/api/calculation', async (req, res) => {
  try {
    const { expression, result, userId } = req.body
    const doc = { expression, result, userId: userId || null, createdAt: new Date() }
    if (historyColl) {
      const r = await historyColl.insertOne(doc)
      doc._id = r.insertedId
      res.json(doc)
    } else {
      doc._id = String(Date.now())
      inMemory.push(doc)
      res.json(doc)
    }
  } catch (err) { res.status(500).json({ error: String(err) }) }
})

app.delete('/api/history/:id', async (req, res) => {
  try {
    const id = req.params.id
    if (historyColl) {
      const r = await historyColl.deleteOne({ _id: new ObjectId(id) })
      res.json({ deletedCount: r.deletedCount })
    } else {
      const before = inMemory.length
      inMemory = inMemory.filter(x => x._id !== id)
      res.json({ deletedCount: before - inMemory.length })
    }
  } catch (err) { res.status(500).json({ error: String(err) }) }
})

app.delete('/api/history', async (req, res) => {
  try {
    if (historyColl) {
      const r = await historyColl.deleteMany({})
      res.json({ deletedCount: r.deletedCount })
    } else {
      const before = inMemory.length
      inMemory = []
      res.json({ deletedCount: before })
    }
  } catch (err) { res.status(500).json({ error: String(err) }) }
})

initDb().then(()=>{
  app.listen(PORT, ()=> console.log(`Server listening on ${PORT}`))
})
