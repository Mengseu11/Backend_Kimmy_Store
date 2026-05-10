const express = require('express')
const requestLogger = require('./requestLogger')
const app = express()
const db = require('./models')
const port = 3000
const cors = require("cors");
require('dotenv').config()
const {Category,product,Customer,Order,OrderDetail} = db
const path = require("path");
const authRoute = require('./src/routes/auth')
const customerRoute = require('./src/routes/customer')
const userRoute = require('./src/routes/user')
const productRoute = require('./src/routes/product')
const orderRoute = require('./src/routes/order')
const categoryRoute = require('./src/routes/category')
const paymentRoute = require("./src/routes/payment");

const fileUpload = require("express-fileupload");
const middlewareRoute = require('./src/middlewares/authMiddlewares')
const authMiddlewares = require('./src/middlewares/authMiddlewares')


const allowedOrigins = [
  "http://localhost:3000",
  "https://www.abc.com",
  "http://localhost:5173",
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    // or if the origin is in the whitelist
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: "GET,POST,PUT,DELETE", // Specify allowed methods
  credentials: true, // Allow cookies to be sent with requests
};

app.use(cors(corsOptions));
app.use(express.json())
const user=[
    {
        id:1,
        name:"Tola",
        gender:"Male",
    },
    {
        id:2,
        name:"Sela",
        gender:"Male",
    },
    {
        id:3,
        name:"Kaka",
        gender:"Female",
    },

]
db.sequelize.authenticate()
.then(() => console.log("database connect successfully"))
.catch((err)=> console.error("Unable to connect to the database: ",err))
app.use(requestLogger)
app.get('/', (req, res) => {
  res.send(user)
})
// app.get('/users',(req,res)=>{
//     res.send(user[0])
// })
// app.post('/users', (req,res)=>{
//     res.send(user[1])
// })  
// app.put('/users',(req,res)=>{
//     res.send(user[2])
// })
// app.delete('/users',(req,res)=>{
//     res.send(user)
// })
// app.all('/Mantainance',(req,res)=>{
//     res.send(user)
// })
// app.get('/api/v1/user/:id',(req,res)=>{
//     const userID = req.params.id;
//     res.status(200).json({
//         message:"Get user Successfully",
//         data:userID
//     })
// })
app.use(
  fileUpload({
    limits: { fileSize: 30 * 1024 * 1024 }, // 30MB
    createParentPath: true,
  }),
);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/customers",authMiddlewares,customerRoute)
app.use("/api/v1/users",authMiddlewares,userRoute)
app.use("/api/v1/products",authMiddlewares, productRoute);
app.use(
  "/uploads/products",
  express.static(path.join(process.cwd(), "uploads/products")),
);
app.use("/api/v1/orders",authMiddlewares, orderRoute);
app.use("/api/v1/categories",authMiddlewares, categoryRoute);
app.use("/api/v1/payments", authMiddlewares ,paymentRoute);
app.post("/api/v1/orders", async (req, res) => {
  try {
    console.log("Request body", req.body);
    const {  items, discount } = req.body;

    // const customer = await Customer.findByPk(customerId);
    // console.log("Customer", customer);

    // if (!customer) {
    //   res.json({
    //     message: "Customer not found",
    //   });
    // }
    const orderNumber = generateInvoiceNumber()
    const orderDetailsData = [];
    let total = 0;
    for (const item of items) {
      const { productId, qty } = item;

      // Get product info
      const products = await product.findByPk(productId);
      if (!products) {
        res.json({
          message: `Product id=${productId} not found`,
        });
      }

      console.log("Product", products);
      const amount = products.price * qty;

      // total = total + amount
      total += amount;

      orderDetailsData.push({
        productId,
        productName: products.name,
        productPrice: products.price,
        qty,
        amount,
      });
    }

    console.log("OrderDetails", orderDetailsData);

    // Create order into db
    const createdOrder = await Order.create({
      customerId: 0,
      orderNumber: orderNumber,
      total: total,
      discount: discount,
      orderDate: new Date(),
      location: "N/A",
    });

    console.log("Created order", createdOrder);

    // Create order detail into db

    const orderDetails = orderDetailsData.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      productPrice: item.productPrice,
      qty: item.qty,
      amount: item.amount,
      orderId: createdOrder.id,
    }));

    await OrderDetail.bulkCreate(orderDetails);

    const completedOrder = await Order.findByPk(createdOrder.id, {
      include: [
        // {
        //   model: Customer,
        //   as: "customer",
        // },
        {
          model: OrderDetail,
          as: "orderDetails",
        },
      ],
    });
    res.json({
      message: "Order completed",
      data: completedOrder,
    });
  } catch (error) {
    console.log("Error", error);
  }
});
function generateInvoiceNumber() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `INV-${year}${month}${day}-${hours}${minutes}`;
}

app.post("/api/v1/users",(req,res)=>{
    const name = req.body.name;
    res.json({
        message:"Create User Successfully",
        data: name,
        statusCode: 201,
    })
})






app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
