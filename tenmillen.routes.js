import express from 'express'
import { exportTenMillionExcel, importenmillenExcel } from '../controller/new.controller.js'
import upload from '../middaleware/multer.middaleware.js'


const tenmillenRoutes = express.Router()

tenmillenRoutes.get("/tenmillen",exportTenMillionExcel) 
tenmillenRoutes.post("/import-ten-million-excel",upload.single("file"),importenmillenExcel) 

export default tenmillenRoutes