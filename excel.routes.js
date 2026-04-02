// // import express from "express";
// // import { generateStudents } from "../controller/student.controller.js";

// // const studentRoutes = express.Router();

// // studentRoutes.get("/list", generateStudents);

// // export default studentRoutes;

// import express from "express";
// import multer from "multer";

// import {
//   downloadSampleExcel,
//   importExcel
// } from "../controller/student.controller.js";
// import upload from "../middaleware/multer.middaleware.js";

// const router = express.Router();

// // const upload = multer({ storage: multer.memoryStorage() });

// router.get("/download-sample-excel", downloadSampleExcel);
// // router.get("/student/download-sample-excel", downloadSampleExcel);

// router.post(
//   "/import-excel",
//   upload.single("file"),
//   importExcel
// );

// export default router;


import express from "express";
import upload from "../middaleware/multer.middaleware.js";

import {
  downloadSampleExcel,
  importExcel
} from "../controller/student.controller.js";

const router = express.Router();

router.get("/download-sample-excel", downloadSampleExcel);

router.post(
  "/import-excel",
  upload.single("file"),
  importExcel
);

export default router;