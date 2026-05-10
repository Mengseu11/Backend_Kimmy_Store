const jwt = require('jsonwebtoken')

const authMiddlewares = (req,res,next)=>{
    try {
        const authHeader =  req.header("Authorization")
        if(!authHeader){
            res.json({
                message : "Access denied Unauthorized"
            })
        }
        const token = authHeader.split(" ")[1]
        jwt.verify(token,"sala-express")
        next()
    } catch (error) {
        console.log("ERROR",error);
        res.json({
            message : `Error ${error}`
        })       
    }
}
module.exports = authMiddlewares;