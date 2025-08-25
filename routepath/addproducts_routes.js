const express = require('express')
const router = express.Router()
const path = require('../Routes/AddproductsRoutes')




router.get('/GetAll',path.GetAll),
router.get('/GetById',path.GetById),
router.post('/Insert',path.Insert),
router.post('/Update',path.Update),
router.post('/Delete',path.Delete)





module.exports = router
