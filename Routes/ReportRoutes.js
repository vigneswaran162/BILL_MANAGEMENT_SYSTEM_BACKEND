
const db = require('../config')

module.exports.DateWiseBillDetails = async function(req,res){
    let param = req.query
    let qry =""
    try{
        qry = "exec proc_BillDetails '" + param.FromDate + "','" + param.ToDate + "'";
         let response = await db.query(qry)
         res.status(200).send(response[0])
    }catch(err){
        res.send({
            Boolval: false,
            error: err.message
        });
    }
}