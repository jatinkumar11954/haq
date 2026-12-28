import type { Language } from "./i18n";

export type LiveExtrasText = {
  testBoxTitle: string;
  testBoxHint: string;
  loadWrongPdf: string;
  loadRoomPdf: string;
  loadingPdf: string;
  receiptTitle: string;
  receiptMeta: (readModel: string, proofModel: string, seconds: number) => string;
  loadCaseIntoCalc: (token: string) => string;
  loadedCaseNote: (token: string) => string;
};

export const LIVE_EXTRAS_TEXT: Record<Language, LiveExtrasText> = {
  en: {
    testBoxTitle: "No hospital papers handy? Try a made-up test PDF with live AI",
    testBoxHint: "Loads made-up PDF pages right into this form so you can test on-device blackout and run a real live Gemini check.",
    loadWrongPdf: "Load test PDF: Wrongful denial",
    loadRoomPdf: "Load test PDF: Room-rent check",
    loadingPdf: "Loading test PDF…",
    receiptTitle: "Live Gemini verification receipt",
    receiptMeta: (readModel, proofModel, seconds) =>
      `${readModel} + ${proofModel} · Checked live in ${seconds}s · HMAC-SHA256 sealed · 0 bytes stored`,
    loadCaseIntoCalc: (token) => `Load ${token} into calculators`,
    loadedCaseNote: (token) => `Loaded ${token} into the calculators below — tweak dates or room rent to test what-if scenarios.`,
  },
  hi: {
    testBoxTitle: "अपने कागज़ पास नहीं हैं? लाइव AI जाँच के लिए नकली टेस्ट PDF आज़माएँ",
    testBoxHint: "यह नकली टेस्ट PDF सीधे इस फ़ॉर्म में लोड करता है ताकि आप ब्लैकआउट और असली लाइव Gemini जाँच आज़मा सकें।",
    loadWrongPdf: "टेस्ट PDF लोड करें: गलत रिजेक्शन",
    loadRoomPdf: "टेस्ट PDF लोड करें: कमरा खर्च जाँच",
    loadingPdf: "टेस्ट PDF लोड हो रहा है…",
    receiptTitle: "लाइव Gemini जाँच रसीद",
    receiptMeta: (readModel, proofModel, seconds) =>
      `${readModel} + ${proofModel} · ${seconds} सेकंड में लाइव जाँच · HMAC-SHA256 सील · 0 बाइट सेव`,
    loadCaseIntoCalc: (token) => `${token} को कैलकुलेटर में लोड करें`,
    loadedCaseNote: (token) => `${token} का डेटा नीचे कैलकुलेटर में भर दिया गया है — तारीख या कमरा बदलकर तुरंत असर देखें।`,
  },
  te: {
    testBoxTitle: "ఆసుపత్రి పేపర్లు దగ్గర లేవా? లైవ్ AI కోసం నమూనా టెస్ట్ PDF ప్రయత్నించండి",
    testBoxHint: "ఈ నమూనా PDF పేజీలు నేరుగా ఇక్కడ లోడ్ అవుతాయి — మీరు బ్లాక్అవుట్ చేసి, అసలు లైవ్ Gemini చెక్ ప్రయత్నించవచ్చు.",
    loadWrongPdf: "టెస్ట్ PDF లోడ్ చేయండి: తప్పు రిజెక్షన్",
    loadRoomPdf: "టెస్ట్ PDF లోడ్ చేయండి: గది అద్దె చెక్",
    loadingPdf: "టెస్ట్ PDF లోడ్ అవుతోంది…",
    receiptTitle: "లైవ్ Gemini తనిఖీ రసీదు",
    receiptMeta: (readModel, proofModel, seconds) =>
      `${readModel} + ${proofModel} · ${seconds} సెకన్లలో లైవ్ చెక్ · HMAC-SHA256 సీల్ · 0 బైట్లు సేవ్`,
    loadCaseIntoCalc: (token) => `${token} ను కాలిక్యులేటర్‌లో లోడ్ చేయండి`,
    loadedCaseNote: (token) => `${token} వివరాలు కింది కాలిక్యులేటర్‌లో లోడ్ అయ్యాయి — తేదీలు లేదా గది అద్దె మార్చి ఫలితం చూడండి.`,
  },
};
