const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const DICT_FILE = 'Wortliste_jan_26.xlsx';
const DOMAIN_FILE = 'Domain_jan_26.xlsx';
const OUTPUT_DICT_FILE = path.join(__dirname, '..', 'src', 'data', 'dictionary.json');
const OUTPUT_DOMAINS_FILE = path.join(__dirname, '..', 'src', 'data', 'domains.json');
const OUTPUT_DIR = path.dirname(OUTPUT_DICT_FILE);

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Helper for safe trimming
const safeTrim = (val) => val ? String(val).trim() : null;

// Helper to extract lookup keys from a complex dictionary string
function extractKeys(rawString) {
    if (!rawString) return [];
    let cleaned = rawString.replace(/\(.*?\)/g, ' ');
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    const parts = cleaned.split(/[,/]/);
    return parts.map(p => {
        let s = p.trim();
        s = s.replace(/^~/, '').trim();
        return s;
    }).filter(s => s.length > 0);
}

// ---------------------------------------------------------
// 1. Process Main Dictionary (Wortliste)
// ---------------------------------------------------------
console.log(`Reading dictionary file: ${DICT_FILE}`);
const workbookDict = XLSX.readFile(DICT_FILE);

let globalIdCounter = 1;
const allDictData = [];
// Map for quick lookup: normalized Devanagari word -> List of dictionary entries
// ... existing DOMAIN_MAPPING and normalizeDomain function ...

// Helper to normalize domain names to match canonical keys
// Canonical format from Domain file logic: "Marathi/English"
// e.g., "प्राणी/Animals"
const DOMAIN_MAPPING = {
    // Typos and Singular/Plural fixes
    "Animals प्राणी": "प्राणी/Animals",
    "प्राणी": "प्राणी/Animals",
    "प्राणी/Animal": "प्राणी/Animals",
    "प्राणी/Animalss": "प्राणी/Animals",

    "Food अन्न": "अन्न/Food",

    "Body parts अवयव": "अवयव/Body parts",
    "अवयव/ Body parts": "अवयव/Body parts",
    "अवयव/Bodyparts": "अवयव/Body parts",
    "अवयव": "अवयव/Body parts",

    "पक्षी": "पक्षी/Birds",
    "पक्षी/Fruits": "पक्षी/Birds",

    "झाड/ Trees": "झाड/Trees",
    "झाड /Trees": "झाड/Trees",
    "झाड": "झाड/Trees",

    "फळ/ Fruits": "फळ/Fruits",
    "फळ /Fruits": "फळ/Fruits",

    // NOTE: "पक्षी/Fruits" mapped to Birds above based on "पक्षी". 
    // If text was "Fruits", it should go to Fruits. One entry had this.

    "कंद/ Tubers": "कंद/Tubers",
    "कंद": "कंद/Tubers",

    // CRITICAL FIX: "अवजार/Tools" -> "अवजारे/Tools" (Plural Marathi)
    "अवजार/Tools": "अवजारे/Tools",
    "अवजार/ Tools": "अवजारे/Tools",
    "अवजार /Tool": "अवजारे/Tools",
    "अवजार": "अवजारे/Tools",

    "भावना /Emotions": "भावना/Emotions",

    "रंग/ Colours": "रंग/Colours",

    "घर/ Home": "घर/Home",

    // Fix: singular -> plural
    "महिना/ Month": "महिना/Months",
    "महिना/Month": "महिना/Months",

    "देव/ Gods": "देव/Gods",

    "निसर्ग/Nature, वस्तू/Objects": "निसर्ग/Nature",
    "वस्तू/Object": "वस्तू/Objects",

    // Split valid keys? Or Map to primary?
    "कीटक/Insects, अन्न/Food, आरोग्य/Health": "कीटक/Insects",

    "गुणधर्म/Chracteristics": "गुणधर्म/Characteristics", // Typo fix
    "गुणधर्म/Chara": "गुणधर्म/Characteristics",

    // Complex mapping
    "शिकार/Hunting": "शिकार/Fishing,Hunting मासेमारी,",
    "मासेमारी/Fishing": "शिकार/Fishing,Hunting मासेमारी,",

    "व्यवसाय/Profession": "व्यवसाय/Professions", // Plural

    "कपडे/Clothes": "कपडे/Clothing", // Mismatch
    "कपडे/Cloths": "कपडे/Clothing",
    "कपडे/Cloths,दागिना/Ornaments": "कपडे/Clothing",

    "वाक्प्रचार/Phrase/वाक्प्रचार - Proverb - म्हण": "म्हणी/Phrase,Proverbवाक्प्रचार,",
    "वाक्प्रचार/Phrase/ proverb/म्हण": "म्हणी/Phrase,Proverbवाक्प्रचार,",
    "वाक्प्रचार/Phrase/proverb/म्हण": "म्हणी/Phrase,Proverbवाक्प्रचार,",
    "वाक्प्रचार/Phrase": "म्हणी/Phrase,Proverbवाक्प्रचार,",

    "सण/फेस्टिवल्सची": "सण/Festivals",

    "धान्य/grains": "धान्य/Grains",
    "फुल/Flowers": "फूल/Flowers",

    "कला/Arts": "कला/Art",
    "भाजी": "भाजी/Vegetables",
    "निसर्ग": "निसर्ग/Nature",

    // Combined / Edges
    "प्राणी/Animals, शिवी/Curse words": "प्राणी/Animals",
    "अवयव/Body parts शिवी/curse words": "अवयव/Body parts",
    "झाड/Trees, फळ/Fruits": "झाड/Trees",
    "निसर्ग/Nature, महिना/Month": "निसर्ग/Nature",
    "फळ/Fruits,J134 आरोग्य/Health": "फळ/Fruits",
};

function normalizeDomain(rawDomain) {
    if (!rawDomain) return null;
    let d = rawDomain.trim();

    // Explicit mapping for known typos
    if (DOMAIN_MAPPING[d]) return DOMAIN_MAPPING[d];

    // Try to handle "Word/ Word" spacing
    d = d.replace(/\s*\/\s*/g, '/');

    // If it is just English or just Marathi, we might need a reverse lookup 
    // from the loaded domain keys. 
    // But for now, let's fix the specific ones we saw in the check.

    return d;
}

// Map for quick lookup: normalized Devanagari word -> List of dictionary entries
const wordLookup = new Map();

workbookDict.SheetNames.forEach(sheetName => {
    const sheet = workbookDict.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    const cleanData = rawData.map((row) => {
        if (!safeTrim(row['माडिया शब्द देवनागरी ']) && !safeTrim(row['English meaning'])) {
            return null;
        }

        const madiyaWord = safeTrim(row['माडिया शब्द देवनागरी ']);
        const id = globalIdCounter++;

        let domain = safeTrim(row['Domain']);
        if (domain) {
            domain = normalizeDomain(domain);
        }

        const entry = {
            id: id,
            sheet: sheetName,
            original_sr_no: row['Sr. No.'],
            letter: safeTrim(row['Letter']),
            audioId: row['Audio No.'],
            marathi_word: madiyaWord,
            marathi_meaning: safeTrim(row['मराठी अर्थ']),
            ipa: safeTrim(row['IPA']),
            iast: safeTrim(row['IAST']),
            english_meaning: safeTrim(row['English meaning']),
            part_of_speech: safeTrim(row['Wortart']),
            domain: domain,
            photoId: row['Photo']
        };

        if (madiyaWord) {
            const keys = extractKeys(madiyaWord);
            keys.forEach(key => {
                if (!wordLookup.has(key)) {
                    wordLookup.set(key, []);
                }
                wordLookup.get(key).push(entry);
            });
        }

        return entry;
    }).filter(item => item !== null);

    allDictData.push(...cleanData);
});

console.log(`Dictionary processing done: ${allDictData.length} entries.`);

// ---------------------------------------------------------
// 2. Process Domain Lists (Domain_jan_26)
// ---------------------------------------------------------
if (fs.existsSync(DOMAIN_FILE)) {
    console.log(`Reading domain file: ${DOMAIN_FILE}`);
    const workbookDomain = XLSX.readFile(DOMAIN_FILE);
    const domainData = {};
    let totalDomainWords = 0;
    let matchedDomainWords = 0;

    workbookDomain.SheetNames.forEach(sheetName => {
        const sheet = workbookDomain.Sheets[sheetName];
        const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        // Normalize Sheet Name to match Dictionary format
        let domainKey = sheetName;
        const parts = sheetName.trim().split(/\s+/);
        if (parts.length >= 2) {
            const marathiPart = parts.pop();
            const englishPart = parts.join(' ');
            domainKey = `${marathiPart}/${englishPart}`;
        }
        // Apply mapping if any
        domainKey = normalizeDomain(domainKey);

        const contentRows = rawRows.slice(1);

        const validItems = contentRows.map(row => {
            const madiyaDev = safeTrim(row[4]);
            if (!madiyaDev && !safeTrim(row[1])) return null;

            totalDomainWords++;

            let bestEntry = null;
            if (madiyaDev) {
                const keys = extractKeys(madiyaDev);
                for (const key of keys) {
                    if (wordLookup.has(key)) {
                        const candidates = wordLookup.get(key);

                        // Pick Strategy:
                        // 1. Exact domain match
                        bestEntry = candidates.find(c => c.domain === domainKey);

                        // 2. Any assigned domain
                        if (!bestEntry) {
                            bestEntry = candidates.find(c => c.domain !== null);
                        }

                        // 3. Just the first one
                        if (!bestEntry) {
                            bestEntry = candidates[0];
                        }

                        if (bestEntry) break;
                    }
                }
            }

            if (bestEntry) {
                matchedDomainWords++;

                // BACKFILL: If entry has no domain, assign current domain
                if (!bestEntry.domain) {
                    bestEntry.domain = domainKey;
                }
            }

            return {
                english: safeTrim(row[1]),
                madiya_latin: safeTrim(row[2]),
                marathi: safeTrim(row[3]),
                madiya_dev: madiyaDev,
                linkId: bestEntry ? bestEntry.id : null
            };
        }).filter(x => x !== null);

        if (validItems.length > 0) {
            domainData[domainKey] = validItems;
        }
    });

    console.log(`Saving processed data...`);
    fs.writeFileSync(OUTPUT_DICT_FILE, JSON.stringify(allDictData, null, 2));
    fs.writeFileSync(OUTPUT_DOMAINS_FILE, JSON.stringify(domainData, null, 2));

    console.log(`Saved dictionary: ${allDictData.length} entries.`);
    console.log(`Saved domain data. Total words: ${totalDomainWords}. Matched: ${matchedDomainWords} (${((matchedDomainWords / totalDomainWords) * 100).toFixed(1)}%)`);

} else {
    console.warn(`Domain file not found: ${DOMAIN_FILE}`);
    fs.writeFileSync(OUTPUT_DICT_FILE, JSON.stringify(allDictData, null, 2));
}
