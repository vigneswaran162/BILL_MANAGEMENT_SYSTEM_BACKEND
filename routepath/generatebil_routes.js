const express = require('express')
const router = express.Router()
const path = require('../Routes/GenerateBilRoutes')


router.get('/GetAll',path.GetAll),
router.get('/BillNo',path.GetBillNo)
router.post('/Insert',path.Insert),
router.get('/DateWiseReport',path.DateWiseReport)







module.exports = router