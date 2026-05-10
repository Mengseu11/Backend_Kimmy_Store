const express = require('express')

const {User} = require("../../models")

const router =  express.Router()

router.put('/:id', async(req, res)=>{
    try {
        const id = req.params.id
        const {firstName,lastName} = req.body
        let user = await User.findByPk(id)

        if(!user){
            res.json({
                message : `User Id = ${id} not found`    
            })
        }

        user  = await user.update({
            firstName,lastName
        })

        res.json({
            message : "User Update Success",
            data : user
        })

    } catch (error) {
        console.log("Error : ",error);
        
    }
})

router.delete('/:id', async(req,res)=>{
    try {
        const id = req.params.id
        const {firstName,lastName} = req.body
        let user = await User.findByPk(id)

        if(!user){
            res.json({
                message : `User Id = ${id} not found`
            })
        }
        await user.destroy()
    } catch (error) {
        console.log("ERROR : ",error);
        
    }
})

module.exports = router;