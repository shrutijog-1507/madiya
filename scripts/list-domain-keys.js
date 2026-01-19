const fs = require('fs');
const path = require('path');
const DOMAINS_FILE = path.join(__dirname, '..', 'src', 'data', 'domains.json');
const data = JSON.parse(fs.readFileSync(DOMAINS_FILE, 'utf8'));
console.log(Object.keys(data).sort().join('\n'));
