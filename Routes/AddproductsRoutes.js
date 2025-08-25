const { AddproductModel}= require('../Models/AdddProductsModel')
const db = require('../config')

module.exports.GetAll = async function(req,res){
    try{
       let response = await AddproductModel.findAll()
       res.send({
        Boolval:true,
        data:response
       })
    }
    catch(err){
      res.send({
        Boolval:false,
        returnerror: err.message
      })

    }
}

module.exports.GetById = async function(req,res){
  let entity = req.query

  try{

    let response = await AddproductModel.findAll({
      where:{
        ItemName:entity.ItemName,
      }
    })
    res.send({
      Boolval:true,
      data:response,

    })

  }catch(err){
    res.send({
      Boolval:false,
      returnerror:err.message

    })
  }
}
module.exports.Insert = async function(req, res) {
  let entity = req.body;
  let transaction = await db.transaction(); 
  console.log('res',entity)
  try {
    let response = await AddproductModel.create(entity,{transaction,});
    transaction.commit(); 
    res.status(200).send({
      Boolval: true,
      returnerror: "",
    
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

// module.exports.Insert = async function(req,res){
//    let entity = req.query
//    let transcation = await db.transaction();
//    console.log('res:',entity)
//    try{
//         let response = await AddproductModel.create(entity,{
//         transcation
//       })
//       transcation.commit();
//       res.status(200).send({
//           Boolval : true,
//           returnerror : "",
//           data:response
//       })
    
//    }catch(err){
//     if (transcation) {
//       transcation.rollback();
//   }
//        res.send({
//         Boolval :false,
//         returnerror:err.message
//        })
//    }
// }

module.exports.Update = async function (req,res){
  let entity = req.query
  let transaction = db.transaction()
  try{
     let response = await AddproductModel.update(entity,{
      where:{
        ItemName:entity.ItemName
      },transaction
     })
     transaction.commit()
     res.send({
      Boolval:true,
      returnerror:""
     })
  }catch(err){
    if(transaction){
      transaction.rollback()
    }
    res.send({
      Bolval:false,
      returnerror:err.message
    })
  }
}

module.exports.Delete = async function(req,res){
       let entity = req.entity
       let transaction = db.transaction()
       try{
        let response = await AddproductModel.update(entity,{
          where:{
            Void: entity.Void,
            voidedBy: entity.voidedBy,
          },transaction
        })
        transaction.commit()
        res.send({
          Boolval:true,
          returnerror:''
        })

       }catch(err){
        if(transaction){
          transaction.rollback()
        }
        res.send({
          Boolval:false,
          returnerror:err.message
        })
       }
}