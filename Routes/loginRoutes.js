const { EmpDetailsModel } = require('../Models/EmployeeModel')
const jwt = require('jsonwebtoken');
const secretKey = 'your-secret-key';
const db = require('../config')
const JwtToken = require('../index')

// const jwt = require('jsonwebtoken');
// const secretKey = 'your-secret-key';

module.exports.Auth = async function(req, res) {
    const entity = req.body;
    let response = await EmpDetailsModel.findOne({
        where: {
            EmailId: entity.EmailId,
        }
    })
    
    if (!response) {
        return res.send({
            BoolVal: false,
            Error: "User is not found"
        });
    }else if(entity.Password == response.Password){

         const token = JwtToken(entity)
       
         res.send({
          BoolVal: true,
          Token: token,
          user:response,
      })

    }else{
        res.send({
            BoolVal: false,
            Error: "InCorrect Password"
        })
    }
    
    
};

  module.exports.verifyToken = (req,res,next)=>{
    const authheader = req.headers.authorization;
    if(!authheader){
      return res.send({
        BoolVal:false,
        Error:'Missing Token'
      })
    }
    const token = authheader.split(" ")[1];
    jwt.verify(token,secretKey,async (err,decode)=>{
        if(err){
            return res.send({
              BoolVal:false,
              Error:'Invalid Token'
            })
        }
        const user = await EmpDetailsModel.findOne({id:decode.id})
        res.send({
          BoolVal:true,
          message:'verify Token'
        })
        if(!user){
            return res.status(403).json({message: "user not found "})
        }
        req.user = user;
        next()
    })
    }