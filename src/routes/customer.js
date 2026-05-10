const express = require('express')

const {Customer} = require("../../models")
const router = express.Router()

router.get('',async(req,res)=>{
    try {
        const customers = Customer.findAll()
        res.json({
            data : customers
        })
    } catch (error) {
        console.log("ERROR",error);
           
    }
})

router.post('',async(req,res)=>{
    try {
        const customers = Customer.findAll()
        res.json({
            data: customers
        })
    } catch (error) {
        console.log("ERROR",error);
        
    }
})

module.exports = router;