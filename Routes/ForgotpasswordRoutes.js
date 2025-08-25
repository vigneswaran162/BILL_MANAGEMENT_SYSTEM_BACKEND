const users = require('../Models/EmployeeModel')
const nodemailer = require('nodemailer')
const { use } = require('../routepath/Forgotpassword_route')
const ForgotModel = require('../Models/ForgotPasswordModel')


module.exports.resetpassword = async function(req,res){
    let entity = req.body
    console.log(entity)

   try{
    let response = await users.EmpDetailsModel.findOne({
        where:{
            EmailId:entity.EmailId
        }
    })
    console.log(response,'EMAILID')

    if(response){
        const token = Math.floor(1000 + Math.random() * 9000);
        const forgotPassword = await ForgotModel.ForgotPasswordUser.create({
            email:entity.EmailId,
            resetToken:token,
            resetTokenExpires: new Date(Date.now() + 3600000), // 1 hour from now
          });
        const transportmail = nodemailer.createTransport({
            service:'gmail',
            auth:{
                user:'vigneswaran162@gmail.com',
                pass:'ognlwfnjnshvvthx'
            }
        })
    
        const message ={
            from:"vigneswaran162@gmail.com",
            to:entity.EmailId,
            subject:"RESET PASSWORD HAPPY CUP",
            text:'OTP NUMBER: '+token
        }
        
        transportmail.sendMail(message, function(err, info) {
            if(err){
                res.status(404).send({msg:"something went to wrong "})
            }
            res.status(200).send({msg:'email sent',
                                  Boolval:true})
        })
    }else{
        res.status(200).send({msg:'InValid Email;', Boolval:false})
    }
   }catch(err){
    res.send({message:err.message,
        Boolval:false})
   }
 
  
} 

module.exports.OTPCheck = async function(req,res){
    let entity = req.body
    console.log(entity)
    
    try{
        let response = await ForgotModel.ForgotPasswordUser.findOne({
            where:{
                resetToken:entity.OTP
            }
        })
        if(response){
            
            res.send({
                Boolval:true,
                data:response
            })
        }else{
           res.send({Boolval:false,
            Message: 'Invalid OTP Number'})
        }
    }catch(err){
        res.send({Boolval:false,
            Message:err.message})
    }
    
}
module.exports.Reset = async function  (req,res){
    let entity = req.body
       try{
        let response = await  users.EmpDetailsModel.update({
            Password:entity.Password
        },{
            where:{
                EmailId:entity.EmailId
            }
        })
        if(response){
            res.send({Boolval:true})
        }

       }catch(err){
          res.send({Boolval:false,Message:err.message})
       }
}