import type { Language } from "./i18n";

/** Short words for the steps on the home page, the add-papers screen and the proof pictures. */
export type ScreenText = {
  howTitle: string;
  how: { title: string; body: string }[];
  /** The three kinds of paper Haq needs, in the order families usually get them. */
  papers: string[];
  hideAll: string;
  hideAllDone: (count: number) => string;
  wholePage: string;
  markedPart: string;
};

// Hindi and Telugu need review by a fluent speaker before public launch.
export const SCREEN_TEXT: Record<Language, ScreenText> = {
  en: {
    howTitle: "How it works",
    how: [
      { title: "Add your papers", body: "The rejection letter, your policy and the hospital papers. Photos or PDF." },
      { title: "Hide private details", body: "Cover names and ID numbers on your phone, before anything is sent." },
      { title: "See the answer and the proof", body: "Haq shows the page and the exact words behind it." },
    ],
    papers: ["Rejection letter", "Policy", "Hospital papers"],
    hideAll: "Hide names and IDs on every page",
    hideAllDone: (count) => `${count} details covered. Look at each page, and cover anything that was missed.`,
    wholePage: "See the whole page",
    markedPart: "Show the marked part",
  },
  hi: {
    howTitle: "यह कैसे काम करता है",
    how: [
      { title: "अपने कागज़ जोड़ें", body: "क्लेम खारिज होने का पत्र, आपकी पॉलिसी और अस्पताल के कागज़। फ़ोटो या PDF।" },
      { title: "निजी जानकारी छिपाएँ", body: "कुछ भी भेजने से पहले, अपने फ़ोन पर ही नाम और आईडी नंबर छिपाएँ।" },
      { title: "जवाब और सबूत देखें", body: "हक़ वह पन्ना और ठीक वही शब्द दिखाता है जिन पर जवाब टिका है।" },
    ],
    papers: ["खारिज होने का पत्र", "पॉलिसी", "अस्पताल के कागज़"],
    hideAll: "हर पन्ने पर नाम और आईडी छिपाएँ",
    hideAllDone: (count) => `${count} निजी जानकारी छिपा दी गई। हर पन्ना देखें, और जो छूट गया हो उसे भी छिपाएँ।`,
    wholePage: "पूरा पन्ना देखें",
    markedPart: "निशान वाला हिस्सा देखें",
  },
  te: {
    howTitle: "ఇది ఎలా పనిచేస్తుంది",
    how: [
      { title: "మీ పత్రాలు జతచేయండి", body: "తిరస్కరణ లేఖ, మీ పాలసీ, ఆసుపత్రి పత్రాలు. ఫోటో లేదా PDF." },
      { title: "వ్యక్తిగత వివరాలు దాచండి", body: "ఏదైనా పంపే ముందే, మీ ఫోన్‌లోనే పేర్లు, ఐడీ నంబర్లు దాచండి." },
      { title: "జవాబు, రుజువు చూడండి", body: "జవాబుకు ఆధారమైన పేజీని, అసలు మాటలను హక్ చూపిస్తుంది." },
    ],
    papers: ["తిరస్కరణ లేఖ", "పాలసీ", "ఆసుపత్రి పత్రాలు"],
    hideAll: "అన్ని పేజీల్లో పేర్లు, ఐడీలు దాచండి",
    hideAllDone: (count) => `${count} వివరాలు దాచాం. ప్రతి పేజీ చూసి, మిగిలినవి ఉంటే దాచండి.`,
    wholePage: "మొత్తం పేజీ చూడండి",
    markedPart: "గుర్తు పెట్టిన భాగం చూడండి",
  },
};
