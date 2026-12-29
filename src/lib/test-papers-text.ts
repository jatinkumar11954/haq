import type { Language } from "./i18n";

export type LiveExtrasText = {
  testBoxTitle: string;
  testBoxHint: string;
  loadWrongPdf: string;
  loadRoomPdf: string;
  loadAttackPdf: string;
  loadingPdf: string;
  receiptTitle: string;
  receiptMeta: (readModel: string, proofModel: string, seconds: number) => string;
  loadCaseIntoCalc: (token: string) => string;
  loadedCaseNote: (token: string) => string;
  autoHidePii: string;
  autoHidCount: (count: number) => string;
  autoHideNone: string;
  keyboardAddBox: string;
  keyboardHint: string;
  readAloud: string;
  stopReading: string;
};

export const LIVE_EXTRAS_TEXT: Record<Language, LiveExtrasText> = {
  en: {
    testBoxTitle: "No hospital papers handy? Try a made-up test set with live AI",
    testBoxHint: "Loads made-up pages right here so you can test auto-PII blackout, prompt-injection defense, and a real live Gemini check.",
    loadWrongPdf: "Load test PDF: Wrongful denial",
    loadRoomPdf: "Load test PDF: Room-rent check",
    loadAttackPdf: "Load attack test: Prompt injection",
    loadingPdf: "Loading test papers…",
    receiptTitle: "Live Gemini verification receipt",
    receiptMeta: (readModel, proofModel, seconds) =>
      `${readModel} + ${proofModel} · Checked live in ${seconds}s · HMAC-SHA256 sealed · Haq does not store your papers`,
    loadCaseIntoCalc: (token) => `Load ${token} into calculators`,
    loadedCaseNote: (token) => `Loaded ${token} into the calculators below — tweak dates or room rent to test what-if scenarios.`,
    autoHidePii: "Auto-hide personal details",
    autoHidCount: (count) => `Auto-hid ${count} personal detail${count === 1 ? "" : "s"} on your device. Review boxes, undo if needed, then save.`,
    autoHideNone: "No personal IDs or names detected in PDF text. Draw boxes manually over anything private.",
    keyboardAddBox: "Add keyboard box",
    keyboardHint: "Keyboard mode: Arrow keys move the box, Shift + Arrow resizes, Enter locks it in.",
    readAloud: "Read aloud",
    stopReading: "Stop reading",
  },
  hi: {
    testBoxTitle: "अपने कागज़ पास नहीं हैं? लाइव AI जाँच के लिए नकली टेस्ट सेट आज़माएँ",
    testBoxHint: "यह नकली पन्ने सीधे यहाँ लोड करता है ताकि आप ऑटो-PII ब्लैकआउट, प्रॉम्ट-इंजेक्शन बचाव और असली लाइव Gemini जाँच आज़मा सकें।",
    loadWrongPdf: "टेस्ट PDF: गलत रिजेक्शन",
    loadRoomPdf: "टेस्ट PDF: कमरा खर्च जाँच",
    loadAttackPdf: "हमला टेस्ट: छिपा निर्देश (इंजेक्शन)",
    loadingPdf: "टेस्ट कागज़ लोड हो रहे हैं…",
    receiptTitle: "लाइव Gemini जाँच रसीद",
    receiptMeta: (readModel, proofModel, seconds) =>
      `${readModel} + ${proofModel} · ${seconds} सेकंड में लाइव जाँच · HMAC-SHA256 सील · हक़ आपके कागज़ जमा नहीं करता`,
    loadCaseIntoCalc: (token) => `${token} को कैलकुलेटर में लोड करें`,
    loadedCaseNote: (token) => `${token} का डेटा नीचे कैलकुलेटर में भर दिया गया है — तारीख या कमरा बदलकर तुरंत असर देखें।`,
    autoHidePii: "निजी जानकारी अपने-आप छिपाएँ",
    autoHidCount: (count) => `फ़ोन पर ही ${count} निजी जानकारी छिपा दी गई। बॉक्स जाँचें, ज़रूरत हो तो हटाएँ, फिर सेव करें।`,
    autoHideNone: "PDF टेक्स्ट में कोई निजी आईडी या नाम नहीं मिला। निजी हिस्से पर हाथ से बॉक्स बनाएँ।",
    keyboardAddBox: "कीबोर्ड से बॉक्स जोड़ें",
    keyboardHint: "कीबोर्ड: एरो की से बॉक्स खिसकाएँ, Shift + एरो से आकार बदलें, Enter से पक्का करें।",
    readAloud: "सुनें",
    stopReading: "रोकें",
  },
  te: {
    testBoxTitle: "ఆసుపత్రి పేపర్లు దగ్గర లేవా? లైవ్ AI కోసం నమూనా టెస్ట్ సెట్ ప్రయత్నించండి",
    testBoxHint: "నమూనా పేజీలు ఇక్కడే లోడ్ అవుతాయి — ఆటో-PII బ్లాక్అవుట్, ప్రాంప్ట్-ఇంజెక్షన్ రక్షణ, అసలు లైవ్ Gemini చెక్ ప్రయత్నించండి.",
    loadWrongPdf: "టెస్ట్ PDF: తప్పు రిజెక్షన్",
    loadRoomPdf: "టెస్ట్ PDF: గది అద్దె చెక్",
    loadAttackPdf: "అటాక్ టెస్ట్: దాచిన సూచన (ఇంజెక్షన్)",
    loadingPdf: "టెస్ట్ పేపర్లు లోడ్ అవుతున్నాయి…",
    receiptTitle: "లైవ్ Gemini తనిఖీ రసీదు",
    receiptMeta: (readModel, proofModel, seconds) =>
      `${readModel} + ${proofModel} · ${seconds} సెకన్లలో లైవ్ చెక్ · HMAC-SHA256 సీల్ · హక్ మీ పత్రాలను నిల్వ చేయదు`,
    loadCaseIntoCalc: (token) => `${token} ను కాలిక్యులేటర్‌లో లోడ్ చేయండి`,
    loadedCaseNote: (token) => `${token} వివరాలు కింది కాలిక్యులేటర్‌లో లోడ్ అయ్యాయి — తేదీలు లేదా గది అద్దె మార్చి ఫలితం చూడండి.`,
    autoHidePii: "వ్యక్తిగత వివరాలు ఆటోమేటిక్‌గా దాచండి",
    autoHidCount: (count) => `మీ ఫోన్‌లోనే ${count} వ్యక్తిగత వివరాలు నల్లగా కప్పాం. సరిచూసి, కావాలంటే తీసేసి సేవ్ చేయండి.`,
    autoHideNone: "PDF టెక్స్ట్‌లో వ్యక్తిగత పేరు లేదా ఐడీ కనిపించలేదు. చేతితో బాక్స్ గీయండి.",
    keyboardAddBox: "కీబోర్డ్ బాక్స్ జోడించండి",
    keyboardHint: "కీబోర్డ్: ఆరో కీలతో బాక్స్ కదపండి, Shift + ఆరోతో సైజ్ మార్చండి, Enter తో ఫిక్స్ చేయండి.",
    readAloud: "వినండి",
    stopReading: "ఆపండి",
  },
};
