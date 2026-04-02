import express from 'express'
import connectDb from './config/db.js'
// import excelrouter from './routes/excel.routes.js'
import dotenv from 'dotenv'
import studentRoutes from './routes/excel.routes.js'
import tenmillenRoutes from './routes/tenmillen.routes.js'
dotenv.config()
const app = express()

app.use("/api/excel",studentRoutes)
app.use("/api/excel",tenmillenRoutes)

const port = process.env.PORT||8080
app.listen(port,()=>{
    console.log(`Server is started ${port}`)
    connectDb()
})
