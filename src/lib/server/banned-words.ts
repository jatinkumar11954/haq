/** Matches whole words in scripts where \b does not work. */
const wholeWords = (words: string) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${words})(?![\\p{L}\\p{M}])`, "iu");

/** Telugu adds endings to words, so only the start is matched. */
const wordStarts = (words: string) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${words})`, "iu");

/** Haq explains policy papers. It never cites a law, a court or an official body. */
const LAW = [
  wholeWords(
    "acts?|laws?|lawful|unlawful|lawyers?|lawsuits?|advocates?|attorneys?|legal|legally|illegal|illegally|sue|courts?|tribunals?|irdai?|ombuds\\p{L}*|regulat\\p{L}*|statut\\p{L}*|consumer (?:forum|court|commission)|insurance code|guidelines?|section \\d\\S*",
  ),
  // "धारा" also means a policy clause, so it is allowed before a number. The number itself is checked elsewhere.
  wholeWords("कानून|क़ानून|कानूनी|क़ानूनी|अदालत|कोर्ट|कचहरी|वकील|लोकपाल|अधिनियम|उपभोक्ता आयोग|उपभोक्ता फोरम|इरडा|धारा(?!\\s*\\d)"),
  wordStarts("చట్ట|కోర్టు|న్యాయ|లాయర్|అంబుడ్స్|వినియోగదారుల కమిషన్|ఐఆర్‌డీఏ|ఇర్డా"),
];

const PROMISES = [
  wholeWords("definitely|certainly|surely|guarantee[ds]?|promise[ds]?|100 ?%"),
  wholeWords("ज़रूर|जरूर|पक्का|गारंटी|निश्चित"),
  wordStarts("ఖచ్చితంగా|తప్పకుండా|గ్యారెంటీ|హామీ"),
];

/** Numbers must be digits, which code can check. */
const NUMBER_WORDS = [
  wholeWords(
    "two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|(?:twen|thir|for|fif|six|seven|eigh|nine)ty(?:-\\p{L}+)?|hundreds?|thousands?|lakhs?|lacs?|crores?|millions?|dozens?",
  ),
  wholeWords("दस|बीस|तीस|चालीस|पचास|साठ|सत्तर|अस्सी|नब्बे|बारह|चौबीस|छत्तीस|बयालीस|सौ|हज़ार|हजार|लाख|करोड़|करोड"),
  wordStarts("పది|ఇరవై|ముప్పై|నలభై|యాభై|అరవై|డెబ్బై|ఎనభై|తొంభై|వంద|వెయ్యి|వేల|లక్ష|కోటి|కోట్ల"),
];

const LETTER_PHRASES = [
  /\b(?:dear (?:sir|madam|team)|to whom|yours (?:faithfully|sincerely|truly)|subject:)/i,
  wholeWords("महोदय|महोदया|भवदीय|विषय:"),
  wordStarts("మహాశయ|భవదీయ|విషయం:"),
];

const LINKS = [/https?:|www\.|\S@\S|\b\d{8,}\b/i, /\b[\w-]+\.(?:in|com|org|net|gov|co|io|info|app)\b/i];

const matchesAny = (patterns: RegExp[]) => (text: string) => patterns.some((pattern) => pattern.test(text));

export const hasBannedWords = matchesAny([...LAW, ...PROMISES, ...NUMBER_WORDS, ...LINKS]);
export const looksLikeLetter = matchesAny(LETTER_PHRASES);
