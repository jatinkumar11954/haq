export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी" },
  { code: "te", name: "తెలుగు" },
] as const;

export type Language = (typeof LANGUAGES)[number]["code"];

export type HomeText = {
  skipToContent: string;
  title: string;
  intro: string;
  chooseLanguage: string;
  checkClaim: string;
  trySample: string;
  hospitalDesk: string;
  trustPrivacy: string;
  trustProof: string;
  trustRules: string;
  disclaimer: string;
  exampleNeeded: string;
  exampleCompleted: string;
  months: string;
  exampleNote: string;
};

// Hindi and Telugu need review by a fluent speaker before public launch.
export const HOME_TEXT: Record<Language, HomeText> = {
  en: {
    skipToContent: "Skip to main content",
    title: "Health claim rejected?",
    intro: "Haq checks if the insurer’s reason matches your policy, and shows you the proof.",
    chooseLanguage: "Choose your language",
    checkClaim: "Check my claim",
    trySample: "Try a sample",
    hospitalDesk: "Hospital TPA Desk",
    trustPrivacy: "Zero storage — papers stay in memory only",
    trustProof: "Every fact shows its page and exact quote",
    trustRules: "Tested code calculates dates, money and verdict",
    disclaimer: "Haq explains policy wording. It does not give medical advice or a legal guarantee.",
    exampleNeeded: "Waiting period in the policy",
    exampleCompleted: "Time since the policy started",
    months: "months",
    exampleNote: "Made-up example. If a rejection looks right, Haq says so.",
  },
  hi: {
    skipToContent: "मुख्य हिस्से पर जाएँ",
    title: "हेल्थ क्लेम खारिज हो गया?",
    intro: "हक़ जाँचता है कि बीमा कंपनी का कारण आपकी पॉलिसी से मेल खाता है या नहीं, और सबूत दिखाता है।",
    chooseLanguage: "अपनी भाषा चुनें",
    checkClaim: "मेरा क्लेम जाँचें",
    trySample: "नमूना देखें",
    hospitalDesk: "अस्पताल TPA डेस्क",
    trustPrivacy: "कोई डेटा सेव नहीं — निजी जानकारी आपके फ़ोन पर ही छिपाई जाती है",
    trustProof: "हर बात का पन्ना नंबर और पॉलिसी के ठीक वही शब्द दिखते हैं",
    trustRules: "तारीख, रुपये और फ़ैसला जाँचे हुए कोड से तय होते हैं, AI के अंदाज़े से नहीं",
    disclaimer: "हक़ पॉलिसी के शब्द समझाता है। यह डॉक्टरी सलाह या कानूनी गारंटी नहीं देता।",
    exampleNeeded: "पॉलिसी में लिखा वेटिंग पीरियड",
    exampleCompleted: "पॉलिसी शुरू हुए इतना समय हुआ",
    months: "महीने",
    exampleNote: "यह काल्पनिक उदाहरण है। क्लेम खारिज करना सही लगे, तो हक़ वह भी बताता है।",
  },
  te: {
    skipToContent: "ప్రధాన భాగానికి వెళ్లండి",
    title: "హెల్త్ క్లెయిమ్ తిరస్కరించారా?",
    intro: "బీమా కంపెనీ చెప్పిన కారణం మీ పాలసీకి సరిపోతుందో లేదో హక్ పరిశీలించి, ఆధారం చూపిస్తుంది.",
    chooseLanguage: "మీ భాషను ఎంచుకోండి",
    checkClaim: "నా క్లెయిమ్ పరిశీలించండి",
    trySample: "నమూనా చూడండి",
    hospitalDesk: "ఆసుపత్రి TPA డెస్క్",
    trustPrivacy: "డేటా నిల్వ చేయదు — పేరు, ఫోన్ నంబర్ మీ ఫోన్‌లోనే దాచవచ్చు",
    trustProof: "ప్రతి మాటకు పేజీ నంబర్, పాలసీలోని ఖచ్చితమైన వాక్యం చూపిస్తుంది",
    trustRules: "తేదీలు, డబ్బు లెక్క, తుది నిర్ణయం పరీక్షించిన కోడ్ మాత్రమే చేస్తుంది",
    disclaimer: "హక్ పాలసీ పదాలను వివరిస్తుంది. ఇది వైద్య సలహా లేదా చట్టపరమైన హామీ ఇవ్వదు.",
    exampleNeeded: "పాలసీలో ఉన్న వెయిటింగ్ పీరియడ్",
    exampleCompleted: "పాలసీ మొదలై గడిచిన సమయం",
    months: "నెలలు",
    exampleNote: "ఇది కల్పిత ఉదాహరణ. తిరస్కరణ సరైనదిగా కనిపిస్తే, హక్ అదే చెబుతుంది.",
  },
};
