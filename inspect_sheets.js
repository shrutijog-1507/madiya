const XLSX = require('xlsx');
const workbook = XLSX.readFile('Wortliste_25_final.xlsx');

console.log('Total Sheets:', workbook.SheetNames.length);
console.log('Sheet Names:', workbook.SheetNames);

workbook.SheetNames.forEach(name => {
    const sheet = workbook.Sheets[name];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    console.log(`Sheet "${name}": ${data.length} rows`);
});
