require('dotenv').config()
const express = require('express')
const cors = require('cors')
const connectDB = require('./config')
const Product = require('./Models/ProductModel')

const app = express()
app.use(cors())
app.use(express.json())

// Ensure DB is connected (cached across serverless invocations)
app.use(async (req, res, next) => {
  try { await connectDB(); next() }
  catch (err) { res.status(500).send({ Boolval: false, returnerror: 'DB connection failed: ' + err.message }) }
})

app.use('/api/Employee', require('./routepath/employeedetails_route'))
app.use('/api/GenBill', require('./routepath/genbill_routes'))
app.use('/api/Report', require('./routepath/Report_routes'))
app.use('/api/Addproducts', require('./routepath/addproducts_routes'))
app.use('/billProductMaster', require('./routepath/billProductMaster_routes'))

app.use('/billEmployeeMaster', require('./routepath/billEmployeeMaster_routes'))
app.use('/billItemHeader', require('./routepath/billItemHeader_routes'))
app.use('/api/password', require('./routepath/Forgotpassword_route'))
app.use('/api/login', require('./routepath/login_route'))
app.get('/health', (req, res) => res.send({ Boolval: true, status: 'ok' }))

// Products CRUD (MongoDB)
const wrap = (fn) => async (req, res) => {
  try {
    res.send({ Boolval: true, data: await fn(req) })
  } catch (err) {
    res.status(400).send({ Boolval: false, returnerror: err.message })
  }
}

app.get('/products', wrap(() => Product.find()))
app.get('/products/:id', wrap((req) => Product.findById(req.params.id)))
app.post('/products', wrap((req) => Product.create(req.body)))
app.put('/products/:id', wrap((req) =>
  Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })))
app.delete('/products/:id', wrap((req) => Product.findByIdAndDelete(req.params.id)))

module.exports = app
