import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
const options = {}

let client
let clientPromise

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options)
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, options)
  clientPromise = client.connect()
}

export default clientPromise

// Database helpers
export async function getDb() {
  const client = await clientPromise
  return client.db('quiethours')
}

export async function getCollection(collectionName) {
  const db = await getDb()
  return db.collection(collectionName)
}

// Collections
export async function getUsersCollection() {
  return getCollection('users')
}

export async function getBlocksCollection() {
  return getCollection('blocks')
}

export async function getAuditLogsCollection() {
  return getCollection('audit_logs')
}

// User operations
export async function createOrUpdateUser(supabaseId, userData) {
  const users = await getUsersCollection()
  return users.updateOne(
    { supabaseId },
    {
      $set: {
        ...userData,
        supabaseId,
        updatedAt: new Date().toISOString(),
      },
      $setOnInsert: {
        createdAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  )
}

export async function getUserBySupabaseId(supabaseId) {
  const users = await getUsersCollection()
  return users.findOne({ supabaseId })
}

// Block operations
export async function createBlock(blockData) {
  const blocks = await getBlocksCollection()
  const block = {
    ...blockData,
    _id: new Date().getTime().toString() + Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'active',
  }
  await blocks.insertOne(block)
  return block
}

export async function updateBlock(blockId, userId, updates) {
  const blocks = await getBlocksCollection()
  return blocks.updateOne(
    { _id: blockId, userId },
    {
      $set: {
        ...updates,
        updatedAt: new Date().toISOString(),
      },
    }
  )
}

export async function deleteBlock(blockId, userId) {
  const blocks = await getBlocksCollection()
  return blocks.updateOne(
    { _id: blockId, userId },
    {
      $set: {
        status: 'deleted',
        updatedAt: new Date().toISOString(),
      },
    }
  )
}

export async function getUserBlocks(userId, status = 'active') {
  const blocks = await getBlocksCollection()
  return blocks.find({ userId, status }).sort({ startTime: 1 }).toArray()
}

export async function getBlock(blockId) {
  const blocks = await getBlocksCollection()
  return blocks.findOne({ _id: blockId, status: 'active' })
}

// Audit log operations
export async function createAuditLog(userId, action, details) {
  const auditLogs = await getAuditLogsCollection()
  return auditLogs.insertOne({
    _id: new Date().getTime().toString() + Math.random().toString(36).substr(2, 9),
    userId,
    action,
    details,
    timestamp: new Date().toISOString(),
  })
}