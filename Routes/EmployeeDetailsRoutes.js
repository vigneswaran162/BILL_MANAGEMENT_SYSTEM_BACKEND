const {EmpDetailsModel} = require('../Models/EmployeeModel')



module.exports.GetAll= async function(req, res) {
    let entity = req.body;
    try {
      let response = await EmpDetailsModel.findAll();
    
      res.status(200).send({
        Boolval: true,
        returnerror: "",
        data:response,
      });
    } catch (err) {
      res.status(500).send({ 
        Boolval: false,
        returnerror: err.message,
      });
    }
  };

  module.exports.GetById= async function(req, res) {
    let entity = req.query;
    console.log(entity)
    try {
      let response = await EmpDetailsModel.findOne({
        where:{
          EmployeeNo:entity.EmployeeNo
        }
      });

      if (response.Photo != null) {
        var encryptedBytesDepSign = Buffer.from(response.Photo);
        response.Photo = encryptedBytesDepSign.toString("base64");
    
    }
    if (response.Document != null) {
      var encryptedBytesDepSign = Buffer.from(response.Document);
      response.Document = encryptedBytesDepSign.toString("base64");
    }
    
      res.status(200).send({
        Boolval: true,
        data:response,
    
      });
    } catch (err) {
      res.status(500).send({ 
        Boolval: false,
        returnerror: err.message,
      });
    }
  };


  // module.exports.GetById = async function (req, res) {
  //   try {
  //     let entity = req.query;
  //     console.log(entity);
  
  //     let response = await EmpDetailsModel.findOne({
  //       where: {
  //         EmployeeNo: entity.EmployeeNo,
  //       },
  //     });
  
  //     if (response) {
  //       // Check if Photo is not null before converting to base64
  //       if (response.Photo !== null) {
  //         var encryptedBytesDepSign = Buffer.from(response.Photo);
  //         response.Photo = encryptedBytesDepSign.toString('base64');
  //       }
  
  //       res.status(200).send({
  //         Boolval: true,
  //         data: response,
  //       });
  //     } else {
  //       res.status(404).send({
  //         Boolval: false,
  //         message: 'Employee not found',
  //       });
  //     }
  //   } catch (err) {
  //     console.error('Error:', err);
  //     res.status(500).send({
  //       Boolval: false,
  //       returnerror: err.message,
  //     });
  //   }
  // };


  module.exports.Insert = async function(req, res) {
    let entity = req.body;
    console.log(entity)
    try {
      let response = await EmpDetailsModel.findAll({
        where:{
          EmployeeNo:entity.EmployeeNo
        }
      });
      if(response.length>0){
        res.send({
          Boolval: false,
          returnerror: "No already exists ."
      })
      }
      let response1 = await EmpDetailsModel.create(entity);
      res.status(200).send({
        Boolval: true,
        returnerror: "",
    
      });
    } catch (err) {
      res.status(500).send({ 
        Boolval: false,
        returnerror: err.message,
      });
    }
  };

  module.exports.Update = async function (req,res){
    let entity = req.body;
    console.log('Update:',entity)
    try{
       let response = await EmpDetailsModel.update(entity,{
        where:{
          EmployeeNo:entity.EmployeeNo
        }
       })
     
       res.send({
        Boolval:true,
        returnerror:""
       })
    }catch(err){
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
          let response = await EmpDetailsModel.update(entity,{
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