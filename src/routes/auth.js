const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const {User} = require('../../models')
const { where } = require('sequelize')
const router = express.Router()

router.post('/register',async(req,res)=>{
    try {
        console.log("RQ Body",req.body);
        
        const {firstName,lastName,email,password,is_Active} = req.body

        const hashedpassword = await bcrypt.hash(password,10)
        console.log("hashpassword ",hashedpassword);

        const user = await User.create ({
            firstName,
            lastName,
            email,
            password : hashedpassword,
            is_Active,
        })
        console.log("user",user);
        
        res.json({
            message: "Register Successfully",
            data : user
        })
        
    } catch (error) {
        console.log("ERROR",error)
    }
})

router.post('/login',async(req,res)=> {
    try {
        const {email,password} = req.body

        const user = await User.findOne({where: {email}})
        if(!user){
            res.json({
                message : `User email ${email} not found` 
            })
        }

        const isMatch = await bcrypt.compare(password,user.password)
        if(!isMatch){
            res.json({
                message : `Invalid password`
            })
        }

        const token = jwt.sign({
            id : user.id,
            email : user.email,
            fullName : user.firstName + user.lastName
        },"sala-express");

        res.json({
            message : "User Login Successfully",
            data : token,
        })
    } catch (error) {
        console.log("ERROR",error);

    }
})

module.exports = router;