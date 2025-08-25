const express = require('express')
const router = express.Router()
const path = require('../Routes/loginRoutes')
const verifytoken = require('../verifytoken')


router.post('/Auth',path.Auth)
router.get('/verifytoken',path.verifyToken)

module.exports =router