/**
 * Simple Phonetic Transliteration for Marathi/Devanagari
 * Maps English phonetic sequences to Devanagari characters.
 */

const mapping: Record<string, string> = {
    // Vowels
    'a': 'अ', 'aa': 'आ', 'i': 'इ', 'ee': 'ई', 'u': 'उ', 'oo': 'ऊ',
    'e': 'ए', 'ai': 'ऐ', 'o': 'ओ', 'au': 'औ', 'an': 'अं', 'aha': 'अः',

    // Consonants (Base form with Halant/Virama)
    'k': 'क्', 'kh': 'ख्', 'g': 'ग्', 'gh': 'घ्', 'ng': 'ङ्',
    'ch': 'च्', 'chh': 'छ्', 'j': 'ज्', 'jh': 'झ्', 'ny': 'ञ्',
    't': 'ट्', 'th': 'ठ्', 'd': 'ड्', 'dh': 'ढ्', 'n': 'ण्',
    'T': 'त्', 'Th': 'थ्', 'D': 'द्', 'Dh': 'ध्', 'N': 'न्',
    'p': 'प्', 'ph': 'फ्', 'b': 'ब्', 'bh': 'भ्', 'm': 'म्',
    'y': 'य्', 'r': 'र्', 'l': 'ल्', 'v': 'व्', 'w': 'व्',
    'sh': 'श्', 'S': 'ष्', 's': 'स्', 'h': 'ह्', 'L': 'ळ्',
    'ksh': 'क्ष्', 'dny': 'ज्ञ्', 'gy': 'ज्ञ्',

    // Matras (Suffixes)
    'A': 'ा', 'I': 'ि', 'E': 'ी', 'U': 'ु', 'OO': 'ू',
    'ee_m': 'े', 'ai_m': 'ै', 'oo_m': 'ो', 'au_m': 'ौ',
    'M': 'ं', 'H': 'ः',
};

// Simplified transliteration logic
export function transliterate(text: string): string {
    if (!text) return "";

    let result = "";
    let i = 0;
    const input = text.toLowerCase();

    // This is a basic rule-based implementation. 
    // For a production-ready version, one might use a more complex state machine or library.
    // We'll focus on the most common mappings for now.

    const rules = [
        { en: 'aa', hi: 'ा' },
        { en: 'ai', hi: 'ै' },
        { en: 'au', hi: 'ौ' },
        { en: 'kh', hi: 'ख' },
        { en: 'gh', hi: 'घ' },
        { en: 'ch', hi: 'च' },
        { en: 'chh', hi: 'छ' },
        { en: 'jh', hi: 'झ' },
        { en: 'th', hi: 'थ' },
        { en: 'dh', hi: 'ध' },
        { en: 'ph', hi: 'फ' },
        { en: 'bh', hi: 'भ' },
        { en: 'sh', hi: 'श' },
        { en: 'gy', hi: 'ज्ञ' },
        { en: 'a', hi: '' }, // schwa deletion/completion
        { en: 'i', hi: 'ि' },
        { en: 'u', hi: 'ु' },
        { en: 'e', hi: 'े' },
        { en: 'o', hi: 'ो' },
        { en: 'k', hi: 'क' },
        { en: 'g', hi: 'ग' },
        { en: 'j', hi: 'ज' },
        { en: 't', hi: 'त' },
        { en: 'd', hi: 'द' },
        { en: 'n', hi: 'न' },
        { en: 'p', hi: 'प' },
        { en: 'b', hi: 'ब' },
        { en: 'm', hi: 'म' },
        { en: 'y', hi: 'य' },
        { en: 'r', hi: 'र' },
        { en: 'l', hi: 'ल' },
        { en: 'v', hi: 'व' },
        { en: 's', hi: 'स' },
        { en: 'h', hi: 'ह' },
    ];

    // Note: True phonetic transliteration is complex. 
    // For this demo, we'll implement a simple greedy matcher.

    let currentWord = "";
    for (let char of input) {
        if (/[a-z]/.test(char)) {
            currentWord += char;
        } else {
            result += processFragment(currentWord) + char;
            currentWord = "";
        }
    }
    result += processFragment(currentWord);

    return result;
}

function processFragment(fragment: string): string {
    if (!fragment) return "";

    // Basic mapping for "namaskar" style
    // We'll use a very simple greedy approach for now
    let res = "";
    let i = 0;

    const vark: Record<string, string> = {
        'k': 'क', 'kh': 'ख', 'g': 'ग', 'gh': 'घ',
        'ch': 'च', 'chh': 'छ', 'j': 'ज', 'jh': 'झ',
        't': 'त', 'th': 'थ', 'd': 'द', 'dh': 'ध', 'n': 'न',
        'p': 'प', 'ph': 'फ', 'b': 'ब', 'bh': 'भ', 'm': 'म',
        'y': 'य', 'r': 'र', 'l': 'ल', 'v': 'व', 'w': 'व',
        's': 'स', 'sh': 'श', 'h': 'ह',
    };

    const vowels: Record<string, string> = {
        'a': '', 'aa': 'ा', 'i': 'ि', 'ee': 'ी', 'u': 'ु', 'oo': 'ू',
        'e': 'े', 'ai': 'ै', 'o': 'ो', 'au': 'ौ',
    };

    while (i < fragment.length) {
        let match = false;

        // Try 3 chars
        if (i + 2 <= fragment.length) {
            const tri = fragment.substring(i, i + 3);
            if (tri === 'chh') { res += 'छ'; i += 3; continue; }
        }

        // Try 2 chars
        if (i + 1 <= fragment.length) {
            const duo = fragment.substring(i, i + 2);
            if (vark[duo]) {
                res += vark[duo];
                i += 2;
                // Check for following vowel
                if (i < fragment.length && vowels[fragment[i]]) {
                    // Handle 'aa' specifically
                    if (fragment[i] === 'a' && i + 1 < fragment.length && fragment[i + 1] === 'a') {
                        res += vowels['aa'];
                        i += 2;
                    } else {
                        res += vowels[fragment[i]];
                        i += 1;
                    }
                } else if (i < fragment.length && fragment[i] !== ' ' && !vowels[fragment[i]]) {
                    // Half letter if followed by another consonant (basic)
                    res += '्';
                }
                continue;
            }
            if (vowels[duo]) {
                res += (res === "" ? (duo === 'aa' ? 'आ' : 'इ') : vowels[duo]); // Simple start-of-word vs matra
                i += 2;
                continue;
            }
        }

        // Try 1 char
        const single = fragment[i];
        if (vark[single]) {
            res += vark[single];
            i += 1;
            if (i < fragment.length && vowels[fragment[i]]) {
                // Handle 'aa' specifically
                if (fragment[i] === 'a' && i + 1 < fragment.length && fragment[i + 1] === 'a') {
                    res += vowels['aa'];
                    i += 2;
                } else {
                    res += vowels[fragment[i]];
                    i += 1;
                }
            } else if (i < fragment.length && fragment[i] !== ' ' && !vowels[fragment[i]]) {
                res += '्';
            }
            continue;
        }

        if (vowels[single]) {
            // If start of word, use vowel character, else matra (already handled in vark branch for matras)
            if (res === "") {
                const startVowels: Record<string, string> = {
                    'a': 'अ', 'i': 'इ', 'u': 'उ', 'e': 'ए', 'o': 'ओ'
                };
                res += startVowels[single] || single;
            } else {
                res += vowels[single];
            }
            i += 1;
            continue;
        }

        res += single;
        i++;
    }

    return res;
}
