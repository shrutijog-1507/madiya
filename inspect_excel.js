const XLSX = require('xlsx');
const workbook = XLSX.readFile('Wortliste_25_final.xlsx');
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(sheet, { defval: "" });
// Using default to get object with headers as keys

console.log('Total Rows:', data.length);
if (data.length > 0) {
    console.log('First Record Keys:', Object.keys(data[0]));
    console.log('First Record:', JSON.stringify(data[0], null, 2));
    console.log('Second Record:', JSON.stringify(data[1], null, 2));
}
