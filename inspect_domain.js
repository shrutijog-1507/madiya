const XLSX = require('xlsx');

const file = 'Domain_jan_26.xlsx';
const workbook = XLSX.readFile(file);

console.log('Sheet Names:', workbook.SheetNames);

const firstSheet = workbook.SheetNames[0];
const sheet = workbook.Sheets[firstSheet];
const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }); // Header: 1 to see raw array of arrays

console.log(`\n--- First few rows of sheet '${firstSheet}' ---`);
console.log(data.slice(0, 5));
