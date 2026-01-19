const fs = require('fs');
const path = require('path');

const DICT_FILE = path.join(__dirname, '..', 'src', 'data', 'dictionary.json');
const DOMAINS_FILE = path.join(__dirname, '..', 'src', 'data', 'domains.json');

const dictionary = JSON.parse(fs.readFileSync(DICT_FILE, 'utf8'));
// domain data is object { "Domain Name": [ ... ] }
const domainsData = JSON.parse(fs.readFileSync(DOMAINS_FILE, 'utf8'));
const validDomainKeys = new Set(Object.keys(domainsData));

const missingDomains = new Map(); // Domain Name -> Count

dictionary.forEach(entry => {
    if (entry.domain) {
        // Clean/Trim domain just in case
        const d = entry.domain.trim();
        if (!validDomainKeys.has(d)) {
            missingDomains.set(d, (missingDomains.get(d) || 0) + 1);
        }
    }
});

console.log(`Total Dictionary Entries: ${dictionary.length}`);
console.log(`Valid Domain Keys: ${validDomainKeys.size}`);
console.log(`Unique Missing Domains: ${missingDomains.size}`);

if (missingDomains.size > 0) {
    console.log('\n--- Missing Domains (Count) ---');
    // Sort by count desc
    const sorted = [...missingDomains.entries()].sort((a, b) => b[1] - a[1]);
    sorted.forEach(([d, count]) => {
        console.log(`"${d}": ${count}`);
    });
} else {
    console.log('\nAll dictionary domains map to valid domain pages!');
}
