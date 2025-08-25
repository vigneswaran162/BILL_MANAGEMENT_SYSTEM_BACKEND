const {GenBillModel,GenBillDetModel} = require('../Models/GenBillModel')
const db= require('../config')


module.exports.GetAll= async function(req, res) {
    let entity = req.body;
    let transaction = await db.transaction(); 
    console.log('res',entity)
    try {
      let response1 = await GenBillModel.findAll();
      let response2 = await GenBillDetModel.findAll();
      transaction.commit(); 
      res.status(200).send({
        Boolval: true,
        returnerror: "",
        data1:response1,
        data:response2
      
      });
    } catch (err) {
      if (transaction) {
        await transaction.rollback(); 
      }
      res.status(500).send({ 
        Boolval: false,
        returnerror: err.message,
      });
    }
  };


module.exports.Insert = async function(req,res){
    let entity = req.body
    let transaction = await db.transaction();
    

    try{
        let response = await GenBillModel.create(entity)
        let resp2 = await GenBillDetModel.bulkCreate(entity.ItemDet)
        transaction.commit();
        res.send({
            Boolval:true,
            returnerror:""
        })
    }
    catch(err){
        if (transaction) {
            transaction.rollback();
        }
        res.send({
            Boolval:false,
            returnerror:err.message
        })
    }
}

module.exports.GetBillNo = async function (req,res){
    let param = req.query;
    let qry = '';
    try {
        qry = "exec AutoGenCode '" + param.Formname + "';"
        let response = await db.query(qry);
        response = response[0];
        res.status(200).send({
            Boolval: true,
            data:response[0],
            returnerror: ""
        });
    }catch(err){
      res.status(500).send({ 
        Boolval: false,
        returnerror: err.message,
      });
    }
  }

  module.exports.GetReportData = async function (req, res) {
    let entity = req.query;
    let qry = '';
    try {
        qry = "select * from  vw_genBill where BillNo='" + entity.BillNo + "';"
        let response = await db.query(qry);
        response = response[0];
        res.status(200).send({
            Boolval: true,
            data: response,
            returnerror: ""
        });
    }
    catch (err) {
        res.send({
            Boolval: false,
            returnerror: err.message
        });
    }
}

module.exports.GetdaySale = async function (req, res) {
 
  try {
      qry = "select * from  daysalereportHC ;" 
      let response = await db.query(qry);
      response = response[0];
      res.status(200).send({
          Boolval: true,
          data: response,
          returnerror: ""
      });
  }
  catch (err) {
      res.send({
          Boolval: false,
          returnerror: err.message
      });
  }
}
module.exports.GetDateWiseRevenue = async function (req,res){
  let param = req.query;
  let qry = '';
  try {
    qry = "exec DateWiseRevenueReoprt '" + param.FROMDATE + "','" + param.ToDate + "';";
      let response = await db.query(qry);
      response = response[0];
      res.status(200).send({
          Boolval: true,
          data:response,
          returnerror: ""
      });
  }catch(err){
    res.status(500).send({ 
      Boolval: false,
      returnerror: err.message,
    });
  }
}


