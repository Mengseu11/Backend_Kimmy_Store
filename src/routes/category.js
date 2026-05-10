const express = require('express')

const {Category,product} = require("../../models");
const { Op } = require('sequelize');
const router = express.Router()
router.post('', async(req,res)=>{
    const name = req.body.name;
    // const is_Active = req.body.is_Active;
    
    const created = await Category.create({name,is_Active:true})
    
    res.json({
        message : "Category create successfully",
        data : created
    })
})
router.put('/:id', async(req,res)=>{
    const {name} = req.body
    const id = req.params.id
    let category = await Category.findByPk(id)
    
    if(!category){
      res.json({
        message : `Category id =${id} not found`
      })
    }
    category = await category.update({name})
    
    res.json({
        message : "Category Update successfully",
        data : category
    })
})
router.delete('/:id', async(req,res)=>{
    const id = req.params.id
    let category = await Category.findByPk(id)
    
    if(!category){
      res.json({
        message : `Category id =${id} not found`
      })
    }
    await category.destroy()
    
    res.json({
        message : "Category Deleted successfully",
        data : category
    })
})
router.get('',async(req,res)=>{
    let whereCondition = {}
    if(req.query.search){
        whereCondition.name = {
            [Op.iLike] : `%${req.query.search}%`
        }   
    }
    const categories = await Category.findAll({
        where : whereCondition,
        order: [["createdAt", "ASC"]],
        include: [
            {
                model : product,
                as : "products"
            }
        ]
    });

    res.json({
        message : 'Category fetch successfully',
        data : categories
    })
})
router.get("/list", async (req, res) => {
  const categories = await Category.findAll();

  res.json({
    message: "Category fetched successfully",
    data: categories,
  });
});
module.exports = router;