const mongoose = require('mongoose')

let conn = null

module.exports = async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection
  if (!conn) {
    conn = mongoose.connect(process.env.MONGO_URL).then((m) => {
      console.log('MongoDB connected:', m.connection.name)
      return m.connection
    }).catch((err) => { conn = null; throw err })
  }
  return conn
}
