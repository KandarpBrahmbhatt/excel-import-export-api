import ExcelJS from "exceljs";
import { faker } from "@faker-js/faker";

import Student from "../model/student.model.js";
import Standard1 from "../model/standard1.model.js";
import Standard2 from "../model/standard2.model.js";
import Standard3 from "../model/standard3.model.js";


// DOWNLOAD SAMPLE EXCEL
export const downloadSampleExcel = async (req, res) => {
  try {
    const workbook = new ExcelJS.Workbook(); // Creates Excel file in memory
    const sheet = workbook.addWorksheet("Sample Data"); //Creates Excel sheet: 

    sheet.columns = [
      { header: "id", key: "id", width: 10 }, //width column size  We use key in ExcelJS to map data to the correct column when adding rows.
      { header: "name", key: "name", width: 25 },
      { header: "sub1", key: "sub1", width: 10 },
      { header: "sub2", key: "sub2", width: 10 },
      { header: "sub3", key: "sub3", width: 10 },
      { header: "standard", key: "standard", width: 10 }
    ];

    // Generate 10,000 students
    for (let i = 1; i <= 10000; i++) {
      // Insert one student row
      sheet.addRow({
        id: i,
        name: faker.person.fullName(), //name: faker.person.fullName(),
        sub1: Math.floor(Math.random() * 100), //0-99
        sub2: Math.floor(Math.random() * 100),
        sub3: Math.floor(Math.random() * 100),
        standard: Math.floor(Math.random() * 3) + 1
      });
    }
//  tell browser this is Excel file
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=sample_10k.xlsx"
    );

    await workbook.xlsx.write(res); // Write Excel file into response server->broser
    res.end(); 

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error generating excel" });
  }
};

// IMPORT EXCEL => store in mongodb
export const importExcel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload an Excel file with field name file"
      });
    }

    const workbook = new ExcelJS.Workbook(); //Creates empty Excel object in memory
    await workbook.xlsx.load(req.file.buffer); //Reads uploaded Excel file  buffer use because load the memory file to exceljs

    const sheet = workbook.getWorksheet("Sample Data"); // read sample data

    // Return error if sheet name wrong or not found
    if (!sheet) {
      return res.status(400).json({
        message: "Worksheet 'Sample Data' not found"
      });
    }

    const students = []; //Used to store data temporarily before inserting into MongoDB
    const std1 = []; //Used to store data temporarily
    const std2 = [];
    const std3 = [];

    // Loop all Excel rows
    sheet.eachRow((row, index) => {
      if (index === 1) return; //Row 1 = column names
 
      const id = row.getCell(1).value; //getCell means get value from that column
      const name = row.getCell(2).value;
      const sub1 = row.getCell(3).value;
      const sub2 = row.getCell(4).value;
      const sub3 = row.getCell(5).value;
      const standard = row.getCell(6).value;

      students.push({ id, name, sub1, sub2, sub3, standard });

      const marks = {
        studentId: id,
        sub1,
        sub2,
        sub3,
        standard
      };

      if (standard === 1) std1.push(marks); // if standard is 1, push marks to std1 array
      if (standard === 2) std2.push(marks);
      if (standard === 3) std3.push(marks);
    });

    await Student.deleteMany();  //Clear student collection
    await Standard1.deleteMany();
    await Standard2.deleteMany();
    await Standard3.deleteMany();

    if (students.length) await Student.insertMany(students);  //Insert all students
    if (std1.length) await Standard1.insertMany(std1);//Insert only class 1 students.
    if (std2.length) await Standard2.insertMany(std2);
    if (std3.length) await Standard3.insertMany(std3);

    res.json({
      message: "Excel imported successfully",
      totalStudents: students.length
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error importing excel"
    });
  }
};

