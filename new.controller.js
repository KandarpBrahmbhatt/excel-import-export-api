// import Exceljs from "exceljs";
// import { faker } from "@faker-js/faker";

// // import Student from "../model/student.model.js";
// // import Standard1 from "../model/standard1.model.js";
// // import Standard2 from "../model/standard2.model.js";
// // import Standard3 from "../model/standard3.model.js";

// export const exportTenmillenExcel = async (req, resp) => {
//     try {
//         const workbook = new Exceljs.Workbook()
//         const sheet = workbook.addWorksheet("Ten Million Data")

//         sheet.columns = [
//             {header:"id", key:"id", width:10},  
//             {header:"name",key:"name",width:25},
//             {header:"sub1",key:"sub1",width:10},
//             {header:"sub2",key:"sub2",width:10},
//             {header:"sub3",key:"sub3",width:10},
//             {header:"standard",key:"standard",width:10}
//         ];

//         for(let i = 1;i<=10000000;i++){
//             sheet.addRow({
//                 id:i,
//                 name:faker.person.fullName(),
//                 sub1:Math.floor(Math.random()*100),
//                 sub2:Math.floor(Math.random()*100),
//                 sub3:Math.floor(Math.random()*100),
//                 standard:Math.floor(Math.random()*3)+1
//             })
//         }

//         resp.setHeader("content-type","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
//         resp.setHeader("content-disposition","attachment; filename=ten_million_data.xlsx")

//         await workbook.xlsx.write(resp);
//         resp.end();
//         console.log("Excel exported successfully")
//     } catch (error) {
//         console.log("exportTenmillenExcel",error);
//         resp.status(500).json({
//             message: "Error exporting excel"
//         })
//     }
// }


import ExcelJS from "exceljs";
import { faker } from "@faker-js/faker";
import Student from "../model/student.model.js";
import Standard1 from "../model/standard1.model.js";
import Standard2 from "../model/standard2.model.js";
import Standard3 from "../model/standard3.model.js";
import fs from "fs";


export const exportTenMillionExcel = async (req, resp) => {
    try {
        
        resp.setHeader("content-type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        resp.setHeader("content-disposition", "attachment; filename=ten_million_data.xlsx");

        const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream: resp });
        const sheet = workbook.addWorksheet("tenmillen Data");

        sheet.columns = [
            {header:"id", key:"id", width:10},  
            {header:"name", key:"name", width:25},
            {header:"sub1", key:"sub1", width:10},
            {header:"sub2", key:"sub2", width:10},
            {header:"sub3", key:"sub3", width:10},
            {header:"standard", key:"standard", width:10}
        ];

        for (let i = 1; i <= 1000000; i++) {
            sheet.addRow({
                id: i,
                name: faker.person.fullName(),
                sub1: Math.floor(Math.random() * 100),
                sub2: Math.floor(Math.random() * 100),
                sub3: Math.floor(Math.random() * 100),
                standard: Math.floor(Math.random() * 3) + 1
            }).commit(); // commit use write a row immedatly prevent memory overflow

            // show every 100000 rows generated in console
            if (i % 10000 === 0) console.log(`Generated ${i} rows`);
        }

        // Excel completed and downloaded
        await sheet.commit();
        await workbook.commit();
        console.log("Excel exported successfully");

    } catch (error) {
        console.log("exportTenMillionExcel", error);
        resp.status(500).json({ message: "Error exporting excel" });
    }
}

// export const importenmillenExcel = async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         message: "Please upload excel file with field name 'file'"
//       });
//     }

//     const workbook = new ExcelJS.stream.xlsx.WorkbookReader(req.file.path); //This reads Excel row by row

//     let students = [];
//     let std1 = [];
//     let std2 = [];
//     let std3 = [];

//     const BATCH_SIZE = 5000; //Insert every 5000 rows to prevent memory overflow beter performance
//     const LIMIT = 1000000; 
//     let totalProcessed = 0;

//     // clear collections before import new data
//     await Student.deleteMany({});
//     await Standard1.deleteMany({});
//     await Standard2.deleteMany({});
//     await Standard3.deleteMany({});

//     // Loop Excel sheets read excel sheet and row 
//     for await (const worksheetReader of workbook) {  // read sheet by sheet
//       for await (const row of worksheetReader) { //Read row by row 

//         // skip header because colume header is not data
//         if (row.number === 1) continue;

//         // stop after 1 million
//         if (totalProcessed >= LIMIT) break;

//         const values = row.values; // read row value

//         const id = Number(values[1]);
//         const name = values[2];
//         const sub1 = Number(values[3]);
//         const sub2 = Number(values[4]);
//         const sub3 = Number(values[5]);
//         const standard = Number(values[6]);

//         students.push({
//           id,
//           name,
//           standard
//         });

//         const marks = {
//           studentId: id,
//           sub1,
//           sub2,
//           sub3
//         };

//         // Split by standard
//         if (standard === 1) std1.push(marks);
//         else if (standard === 2) std2.push(marks);
//         else if (standard === 3) std3.push(marks);

//         totalProcessed++; //Counts total rows imported.

//         if (totalProcessed % 100000 === 0) {
//           console.log(`Processed ${totalProcessed}`);
//         }

//         // batch insert
//         if (students.length >= BATCH_SIZE) {
//           await Student.insertMany(students);
//           students = [];
//         }

//         if (std1.length >= BATCH_SIZE) {
//           await Standard1.insertMany(std1);
//           std1 = [];
//         }

//         if (std2.length >= BATCH_SIZE) {
//           await Standard2.insertMany(std2);
//           std2 = [];
//         }

//         if (std3.length >= BATCH_SIZE) {
//           await Standard3.insertMany(std3);
//           std3 = [];
//         }
//       }

//       if (totalProcessed >= LIMIT) break;
//     }

//     // insert remaining 
//     if (students.length) await Student.insertMany(students);
//     if (std1.length) await Standard1.insertMany(std1);
//     if (std2.length) await Standard2.insertMany(std2);
//     if (std3.length) await Standard3.insertMany(std3);

//     fs.unlinkSync(req.file.path); // delete uploaded file

//     res.json({
//       message: "1 Million Excel imported successfully",
//       totalInserted: totalProcessed
//     });

//   } catch (error) {
//     console.log("IMPORT ERROR:", error);
//     res.status(500).json({
//       message: "Error importing excel",
//       error: error.message
//     });
//   }
// };



export const importenmillenExcel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload excel file with field name 'file'"
      });
    }

    const workbook = new ExcelJS.stream.xlsx.WorkbookReader(req.file.path);

    let students = [];
    let std1 = [];
    let std2 = [];
    let std3 = [];

    const BATCH_SIZE = 5000;
    const LIMIT = 1000000;
    let totalProcessed = 0;
    let invalidRows = 0; // validation counter

    await Student.deleteMany({});
    await Standard1.deleteMany({});
    await Standard2.deleteMany({});
    await Standard3.deleteMany({});

    for await (const worksheetReader of workbook) {
      for await (const row of worksheetReader) {

        // skip header
        if (row.number === 1) continue;

        if (totalProcessed >= LIMIT) break;

        const values = row.values;

        const id = Number(values[1]);
        const name = values[2];
        const sub1 = Number(values[3]);
        const sub2 = Number(values[4]);
        const sub3 = Number(values[5]);
        const standard = Number(values[6]);

        //  VALIDATION ADDED
        if (
          !id ||
          !name ||
          isNaN(sub1) ||
          isNaN(sub2) ||
          isNaN(sub3) ||
          sub1 < 0 || sub1 > 100 ||
          sub2 < 0 || sub2 > 100 ||
          sub3 < 0 || sub3 > 100 ||
          ![1, 2, 3].includes(standard)
        ) {
          console.log(`Skipping invalid row ${row.number}`);
          invalidRows++;
          continue;
        }

        students.push({
          id,
          name,
          standard
        });

        const marks = {
          studentId: id,
          sub1,
          sub2,
          sub3
        };

        if (standard === 1) std1.push(marks);
        else if (standard === 2) std2.push(marks);
        else if (standard === 3) std3.push(marks);

        totalProcessed++;

        if (totalProcessed % 100000 === 0) {
          console.log(`Processed ${totalProcessed}`);
        }

        // batch insert
        if (students.length >= BATCH_SIZE) {
          await Student.insertMany(students);
          students = [];
        }

        if (std1.length >= BATCH_SIZE) {
          await Standard1.insertMany(std1);
          std1 = [];
        }

        if (std2.length >= BATCH_SIZE) {
          await Standard2.insertMany(std2);
          std2 = [];
        }

        if (std3.length >= BATCH_SIZE) {
          await Standard3.insertMany(std3);
          std3 = [];
        }
      }

      if (totalProcessed >= LIMIT) break;
    }

    // insert remaining
    if (students.length) await Student.insertMany(students);
    if (std1.length) await Standard1.insertMany(std1);
    if (std2.length) await Standard2.insertMany(std2);
    if (std3.length) await Standard3.insertMany(std3);

    fs.unlinkSync(req.file.path);

    res.json({
      message: "1 Million Excel imported successfully",
      totalInserted: totalProcessed,
      invalidRows
    });

  } catch (error) {
    console.log("IMPORT ERROR:", error);
    res.status(500).json({
      message: "Error importing excel",
      error: error.message
    });
  }
};