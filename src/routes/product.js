const express = require("express");
const { v4: uuidv4 } = require("uuid");
const fs = require("fs");
const path = require("path");
const { product, ProductImage,Category } = require("../../models");
const { Op } = require("sequelize");
// const product = require("../../models/product");

const router = express.Router();
router.get("/", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    let whereCondition = {};
    if (req.query.search) {
      whereCondition.name = {
        [Op.iLike]: `%${req.query.search}%`,
      };
    }

    if(req.query.categoryId){
      whereCondition.categoryId = {
        [Op.eq]: req.query.categoryId,
      }
    }

    const offset = (page - 1) * limit;

    const { rows: Products, count: total } = await product.findAndCountAll({
      where: whereCondition,
      distinct: true,
      limit,
      offset,
      order: [["createdAt", "ASC"]],
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        }, 
        {
          model: ProductImage,
          as: "productImages",
          attributes: ["id", "productId", "imageUrl", "fileName"],
        },
      ],
    });
    const totalPages = Math.ceil(total / limit);

    res.json({
      message: "Product fetched successfully",
      data: Products,
      pagination: {
        currentPage: page,
        limit,
        total,
        nextPage: page < totalPages ? page + 1 : null,
        prevPage: page > 1 ? page - 1 : null,
      },
    });
  } catch (error) {
    console.log("Creating product error:", error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
});
// Image upload
router.post("/:id/upload", async (req, res) => {
  try {
    // const file = req.files.file;
    // const productId = req.files.productId

    const { file } = req.files;
    const productId = req.params.id;

    // validate product id
    const Product = await product.findByPk(productId);
    if (!Product) {
      res.json({
        message: `Product id=${productId} not found`,
      });
    }

    console.log("File", file);

    // UUI + file extension
    const fileName = `${uuidv4()}${path.extname(file.name)}`;

    //  Upload file to folder uploads/products
    //  Create file upload path
    const uploadPath = path.join(process.cwd(), "uploads/products", fileName);

    await file.mv(uploadPath);

    // Domain + fileName // domain.com/uploads/products/9871923712.png
    const domain = `${req.protocol}://${req.get("host")}`;
    const imageUrl = `${domain}/uploads/products/${fileName}`;

    const savedImage = await ProductImage.create({
      productId,
      imageUrl,
      fileName: file.name
    });

    res.json({
      message: "Upload image successfully",
      data: savedImage,
    });
  } catch (error) {}
});

router.post('',async(req,res)=>{
    try {
        const {name,categoryId,price,is_Active,qty} = req.body

    const createdProduct = await product.create({name,categoryId,price,is_Active,qty});
    res.json({
        message: "CreatedProduct Successfully",
        data: createdProduct
    })
    } catch (error) {
        console.log("error add data : ",error);
        
    }
})

router.put("/:id",async (req,res)=>{
  try {
    const {id} = req.params
    const {name, price, categoryId, is_Active, qty } = req.body;

    const Product = await product.findByPk(id);
    if(!Product){
      return res.status(404).json({
        message: `Product Id${id} not found.`
      })
    }
    await Product.update({
      name,
      price,
      categoryId,
      is_Active,
      qty,
    })

    const updateProduct = await product.findByPk(id,{
      include: [
        {
          model: Category,
          as : "category",
        },
       
      ]
    })
     
    res.json({
      message : "Product Update Successfully",
      data : updateProduct
    })


  } catch (error) {
    console.log("Updating product error:", error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
})

router.get("/images/:imageId/download", async (req, res) => {
  try {
    const { imageId } = req.params;

    const image = await ProductImage.findByPk(imageId);
    if (!image) {
      res.json({
        message: `Product image id=${imageId} not found`,
      });
    }

    const fileName = image.imageUrl.split("/").pop();
    console.log("File name", fileName);

    const filePath = path.join(process.cwd(), "uploads/products", fileName);

    if (!fs.existsSync(filePath)) {
      res.json({
        message: "File not found",
      });
    }

    // res.download(filePath, fileName);
    console.log("Image data", image)
    res.download(filePath, image.fileName);


  } catch (error) {}
});
router.delete("/images/:imageId", async (req, res) => {
  const { imageId } = req.params;

 const image = await ProductImage.findOne({
    where: {
      id: imageId
    }
  })

  if(!image){
    return res(404).json({
      message: `Product Image id=${imageId} not found`
    })
  }

  // remove image from folder uploads
  const fileName = image.imageUrl.split("/").pop()

  const filePath = path.join(process.cwd(), "uploads/products", fileName)

  if(fs.existsSync(filePath)){
    fs.unlinkSync(filePath)
  }

  // remove data from db
  await image.destroy()

  return res.json({
    message: "Product Image deleted successfully"
  })

});
module.exports = router;