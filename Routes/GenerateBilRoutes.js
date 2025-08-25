const { GenerateBillModel,GenerateBillDetModel}= require('../Models/GenerateBilModel')
const db = require('../config')


module.exports.GetAll= async function(req, res) {
    let entity = req.body;
    let transaction = await db.transaction(); 
    console.log('res',entity)
    try {
      let response1 = await GenerateBillModel.findAll();
      let response2 = await GenerateBillDetModel.findAll();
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


  module.exports.Insert = async function(req, res) {
    let entity = req.body;
    let transaction = await db.transaction();
  
    try {
      let resp = await GenerateBillModel.create(entity, { transaction });
      await transaction.commit();
      res.send({
        Boolval: true,
        returnerror: ""
      });
    } catch (err) {
      if (transaction) {
        await transaction.rollback();
      }
      res.send({
        Boolval: false,
        returnerror: err.message
      });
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

  module.exports.DateWiseReport = async function (req,res){
    let param = req.query;
    let qry = '';
    try {
        qry = "exec GetRecordsByDateRange '" + param.StartDate+ ',' + param.StartDate+"';"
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