import type { DeskFilter, DeskStage, HospitalCase } from "./hospital-desk";
import type { Language } from "./i18n";
import type { ReplyPlan } from "./rules/reply";

export type HospitalText = {
  skipToContent: string;
  title: string;
  subtitle: string;
  familyView: string;
  privacyBadge: string;
  newLiveCase: string;
  clearDesk: string;
  resetDemo: string;
  demoBanner: string;
  liveTag: string;
  sampleTag: string;
  departments: Record<HospitalCase["departmentKey"], string>;
  liveCaseTitle: (n: number) => string;
  kpis: {
    wrongful: string;
    costWarnings: string;
    missingPapers: string;
    validDenials: string;
    savingsNote: (amount: string) => string;
    exposureNote: (amount: string) => string;
  };
  filtersLabel: string;
  filters: Record<DeskFilter, string>;
  searchLabel: string;
  searchPlaceholder: string;
  queueTitle: (shown: number, total: number) => string;
  emptyQueue: string;
  loadPages: string;
  loadingPages: string;
  pagesLoadFailed: string;
  stageLabel: string;
  stages: Record<DeskStage, string>;
  tabsLabel: string;
  tabs: {
    overview: string;
    proof: string;
    letter: string;
    ask: string;
  };
  deskGuidanceTitle: string;
  deskGuidance: Record<ReplyPlan["kind"], string>;
  roomSwitchTitle: string;
  roomSwitchBody: (otherRoom: string, savings: string) => string;
  dutiesTitle: string;
  hospitalDuties: string;
  insurerDuties: string;
  noMissingDuties: string;
  proofSectionTitle: string;
  noPagesYet: string;
  openLetterCta: string;
  noLetterNeeded: string;
  caseClearedNotice: string;
  backToDesk: string;
  liveUploadTitle: string;
  liveUploadHelp: string;
};

// Hindi and Telugu need review by a fluent speaker before public launch.
export const HOSPITAL_TEXT: Record<Language, HospitalText> = {
  en: {
    skipToContent: "Skip to desk workspace",
    title: "Hospital TPA & Billing Desk",
    subtitle: "Verify insurer rejections, catch room-rent deductions before admission, and hand families proof-backed replies — with zero data stored.",
    familyView: "Family view",
    privacyBadge: "In-memory session only — clears on close",
    newLiveCase: "+ Check live patient papers",
    clearDesk: "Clear desk now",
    resetDemo: "Load 4 demo cases",
    demoBanner: "Demo shift loaded with 4 made-up hospital cases (Not live AI). Add live patient papers anytime — all cases stay in browser memory only.",
    liveTag: "Live check",
    sampleTag: "Saved sample · Not live AI",
    departments: {
      surgery: "General Surgery · Cashless Denial",
      ophthalmology: "Ophthalmology · Cashless Denial",
      medicine: "Internal Medicine · PED Query",
      preAdmission: "Pre-Admission · Room Cost Check",
      liveDesk: "Live Patient Check",
    },
    liveCaseTitle: (n) => `Live patient claim #${n}`,
    kpis: {
      wrongful: "Wrongful denials to review",
      costWarnings: "Pre-admission cost warnings",
      missingPapers: "Missing-document holds",
      validDenials: "Valid denials to counsel",
      savingsNote: (amount) => `${amount} avoidable by room switch`,
      exposureNote: (amount) => `${amount} family share flagged`,
    },
    filtersLabel: "Filter shift queue",
    filters: {
      ALL: "All cases",
      LOOKS_WRONG: "Wrongful denials",
      COST_WARNING: "Cost checks",
      NEED_MORE_PAPERS: "Missing papers",
      LOOKS_VALID: "Valid denials",
    },
    searchLabel: "Search cases",
    searchPlaceholder: "Search token, clause or condition…",
    queueTitle: (shown, total) => `Shift queue (${shown} of ${total})`,
    emptyQueue: "No cases match this filter. Reset filters, load the 4 demo cases, or check live patient papers.",
    loadPages: "Load highlighted PDF pages",
    loadingPages: "Loading document pages…",
    pagesLoadFailed: "Could not load sample pages. Please try again.",
    stageLabel: "Desk workflow status",
    stages: {
      NEW: "New triage",
      IN_REVIEW: "Coordinator checking",
      HANDED_TO_FAMILY: "Handed to family",
    },
    tabsLabel: "Case inspector sections",
    tabs: {
      overview: "Summary & desk action",
      proof: "Proof & pages",
      letter: "Letter / family note",
      ask: "Ask Haq",
    },
    deskGuidanceTitle: "Recommended TPA desk action",
    deskGuidance: {
      REVIEW_REQUEST: "Policy dates and clauses contradict the denial. Verify the highlighted proof below, prepare the review letter, and give it to the family to submit.",
      PAPER_REQUEST: "Key proof is missing. Split document collection between hospital MRD and the insurer/family below — do not submit a dispute until records are attached.",
      EXPLANATION: "Do not raise a futile dispute. Counsel the family honestly using the verified policy breakdown and share the plain-language explanation note.",
      NONE: "Additional papers will not resolve this check yet. Review the failure note below with the family.",
    },
    roomSwitchTitle: "Pre-admission savings opportunity",
    roomSwitchBody: (otherRoom, savings) =>
      `A ${otherRoom}/day room is available within the policy limit. Moving before admission avoids about ${savings} in room-rent and proportionate deductions.`,
    dutiesTitle: "Document collection split",
    hospitalDuties: "Hospital MRD / billing desk to provide",
    insurerDuties: "Insurer / family to provide",
    noMissingDuties: "No missing documents — all required facts for this check are proven.",
    proofSectionTitle: "Insurer claim vs policy proof",
    noPagesYet: "Document page images are ready to view on demand.",
    openLetterCta: "Prepare text",
    noLetterNeeded: "No letter applies to this case.",
    caseClearedNotice: "All cases cleared from memory.",
    backToDesk: "Back to desk queue",
    liveUploadTitle: "Check live patient papers",
    liveUploadHelp: "Black out patient name, phone and ID before checking. Results stay in this browser tab’s memory only.",
  },
  hi: {
    skipToContent: "डेस्क पर सीधे जाएँ",
    title: "अस्पताल TPA और बिलिंग डेस्क",
    subtitle: "बीमा रिजेक्शन की जाँच करें, भर्ती से पहले कमरे की कटौती पकड़ें, और परिवार को सबूत के साथ साफ़ जवाब दें — बिना कोई डेटा सेव किए।",
    familyView: "परिवार व्यू",
    privacyBadge: "सिर्फ़ मेमोरी सेशन — बंद करते ही मिट जाएगा",
    newLiveCase: "+ मरीज़ के लाइव कागज़ जाँचें",
    clearDesk: "डेस्क अभी साफ़ करें",
    resetDemo: "4 डेमो केस लोड करें",
    demoBanner: "डेमो शिफ़्ट में 4 नकली अस्पताल केस लोड हैं (लाइव AI नहीं)। आप कभी भी असली मरीज़ के कागज़ जाँच सकते हैं — सब कुछ सिर्फ़ ब्राउज़र मेमोरी में रहता है।",
    liveTag: "लाइव जाँच",
    sampleTag: "नमूना · लाइव AI नहीं",
    departments: {
      surgery: "जनरल सर्जरी · कैशलेस रिजेक्ट",
      ophthalmology: "आँख विभाग · कैशलेस रिजेक्ट",
      medicine: "मेडिसिन · पुरानी बीमारी जाँच",
      preAdmission: "भर्ती से पहले · कमरा खर्च जाँच",
      liveDesk: "लाइव मरीज़ जाँच",
    },
    liveCaseTitle: (n) => `लाइव मरीज़ क्लेम #${n}`,
    kpis: {
      wrongful: "गलत रिजेक्शन (अपील के लिए)",
      costWarnings: "भर्ती से पहले खर्च चेतावनी",
      missingPapers: "अधूरे कागज़ वाले केस",
      validDenials: "सही रिजेक्शन (सच्ची सलाह)",
      savingsNote: (amount) => `कमरा बदलने से ${amount} बच सकते हैं`,
      exposureNote: (amount) => `परिवार पर लगभग ${amount} खर्च`,
    },
    filtersLabel: "शिफ़्ट लिस्ट फ़िल्टर करें",
    filters: {
      ALL: "सभी केस",
      LOOKS_WRONG: "गलत रिजेक्शन",
      COST_WARNING: "खर्च जाँच",
      NEED_MORE_PAPERS: "कागज़ कम हैं",
      LOOKS_VALID: "सही रिजेक्शन",
    },
    searchLabel: "केस खोजें",
    searchPlaceholder: "टोकन, क्लॉज़ या बीमारी खोजें…",
    queueTitle: (shown, total) => `शिफ़्ट लिस्ट (${total} में से ${shown})`,
    emptyQueue: "इस फ़िल्टर में कोई केस नहीं मिला। फ़िल्टर हटाएँ, 4 डेमो केस लोड करें, या लाइव कागज़ जाँचें।",
    loadPages: "हाइलाइट किए PDF पन्ने खोलें",
    loadingPages: "कागज़ के पन्ने खुल रहे हैं…",
    pagesLoadFailed: "नमूना पन्ने नहीं खुल सके। कृपया फिर कोशिश करें।",
    stageLabel: "डेस्क स्थिति",
    stages: {
      NEW: "नया केस",
      IN_REVIEW: "कोऑर्डिनेटर जाँच में",
      HANDED_TO_FAMILY: "परिवार को दिया गया",
    },
    tabsLabel: "केस विवरण टैब",
    tabs: {
      overview: "सारांश और अगला कदम",
      proof: "सबूत और पन्ने",
      letter: "पत्र / परिवार नोट",
      ask: "हक़ से पूछें",
    },
    deskGuidanceTitle: "TPA डेस्क के लिए अगला कदम",
    deskGuidance: {
      REVIEW_REQUEST: "पॉलिसी की तारीखें और नियम रिजेक्शन के खिलाफ़ हैं। नीचे सबूत मिलाएँ, समीक्षा पत्र तैयार करें और परिवार को भेजने के लिए दें।",
      PAPER_REQUEST: "ज़रूरी सबूत अधूरा है। नीचे अस्पताल MRD और बीमा कंपनी/परिवार के बीच कागज़ बाँटें — कागज़ जोड़े बिना अपील न भेजें।",
      EXPLANATION: "बेवजह अपील न भेजें। जाँचे हुए पॉलिसी सबूत दिखाकर परिवार को ईमानदारी से समझाएँ और परिवार नोट दें।",
      NONE: "सिर्फ़ और कागज़ जोड़ने से यह जाँच पूरी नहीं होगी। नीचे लिखा कारण परिवार के साथ देखें।",
    },
    roomSwitchTitle: "भर्ती से पहले बचत का मौका",
    roomSwitchBody: (otherRoom, savings) =>
      `${otherRoom}/दिन का कमरा पॉलिसी सीमा में उपलब्ध है। भर्ती से पहले वह कमरा चुनने से लगभग ${savings} की कटौती बच सकती है।`,
    dutiesTitle: "कौन से कागज़ किसे देने हैं",
    hospitalDuties: "अस्पताल MRD / बिलिंग डेस्क से लें",
    insurerDuties: "बीमा कंपनी / परिवार से लें",
    noMissingDuties: "कोई कागज़ कम नहीं — इस जाँच के सभी ज़रूरी सबूत मिल चुके हैं।",
    proofSectionTitle: "बीमा कंपनी की बात बनाम पॉलिसी सबूत",
    noPagesYet: "कागज़ के पन्ने देखने के लिए तैयार हैं।",
    openLetterCta: "पत्र तैयार करें",
    noLetterNeeded: "इस केस के लिए कोई पत्र ज़रूरी नहीं है।",
    caseClearedNotice: "सभी केस मेमोरी से मिटा दिए गए।",
    backToDesk: "डेस्क लिस्ट पर वापस जाएँ",
    liveUploadTitle: "मरीज़ के लाइव कागज़ जाँचें",
    liveUploadHelp: "जाँच से पहले मरीज़ का नाम, फ़ोन और पहचान नंबर काले बॉक्स से छिपाएँ। नतीजे सिर्फ़ इस टैब की मेमोरी में रहते हैं।",
  },
  te: {
    skipToContent: "డెస్క్ పని ప్రదేశానికి వెళ్లండి",
    title: "ఆసుపత్రి TPA & బిల్లింగ్ డెస్క్",
    subtitle: "బీమా రిజెక్షన్లు సరిచూడండి, అడ్మిషన్ ముందే గది అద్దె కోతలను గుర్తించండి, కుటుంబాలకు ఆధారాలతో జవాబు ఇవ్వండి — డేటా సేవ్ చేయకుండా.",
    familyView: "కుటుంబ వ్యూ",
    privacyBadge: "మెమరీ సెషన్ మాత్రమే — మూసేస్తే పోతుంది",
    newLiveCase: "+ రోగి లైవ్ పేపర్లు చెక్ చేయండి",
    clearDesk: "డెస్క్ ఇప్పుడే క్లియర్ చేయండి",
    resetDemo: "4 డెమో కేసులు లోడ్ చేయండి",
    demoBanner: "డెమో షిఫ్ట్‌లో 4 నమూనా ఆసుపత్రి కేసులు ఉన్నాయి (లైవ్ AI కాదు). ఎప్పుడైనా అసలు రోగి పేపర్లు చెక్ చేయవచ్చు — అన్నీ బ్రౌజర్ మెమరీలోనే ఉంటాయి.",
    liveTag: "లైవ్ చెక్",
    sampleTag: "నమూనా · లైవ్ AI కాదు",
    departments: {
      surgery: "జనరల్ సర్జరీ · క్యాష్‌లెస్ రిజెక్ట్",
      ophthalmology: "కంటి విభాగం · క్యాష్‌లెస్ రిజెక్ట్",
      medicine: "మెడిసిన్ · పాత జబ్బు ప్రశ్న",
      preAdmission: "అడ్మిషన్ ముందు · గది ఖర్చు చెక్",
      liveDesk: "లైవ్ రోగి చెక్",
    },
    liveCaseTitle: (n) => `లైవ్ రోగి క్లెయిమ్ #${n}`,
    kpis: {
      wrongful: "తప్పు రిజెక్షన్లు (అప్పీల్‌కు)",
      costWarnings: "అడ్మిషన్ ముందు ఖర్చు హెచ్చరికలు",
      missingPapers: "పేపర్లు తక్కువగా ఉన్న కేసులు",
      validDenials: "సరైన రిజెక్షన్లు (నిజమైన సలహా)",
      savingsNote: (amount) => `గది మారిస్తే ${amount} ఆదా అవుతుంది`,
      exposureNote: (amount) => `కుటుంబ వాటా సుమారు ${amount}`,
    },
    filtersLabel: "షిఫ్ట్ లిస్ట్ ఫిల్టర్ చేయండి",
    filters: {
      ALL: "అన్ని కేసులు",
      LOOKS_WRONG: "తప్పు రిజెక్షన్లు",
      COST_WARNING: "ఖర్చు చెక్‌లు",
      NEED_MORE_PAPERS: "పేపర్లు కావాలి",
      LOOKS_VALID: "సరైన రిజెక్షన్లు",
    },
    searchLabel: "కేసులు వెతకండి",
    searchPlaceholder: "టోకెన్, క్లాజ్ లేదా జబ్బు వెతకండి…",
    queueTitle: (shown, total) => `షిఫ్ట్ లిస్ట్ (${total}లో ${shown})`,
    emptyQueue: "ఈ ఫిల్టర్‌లో కేసులు లేవు. ఫిల్టర్ తీసేయండి, 4 డెమో కేసులు లోడ్ చేయండి లేదా లైవ్ పేపర్లు చెక్ చేయండి.",
    loadPages: "హైలైట్ చేసిన PDF పేజీలు తెరవండి",
    loadingPages: "పేజీలు లోడ్ అవుతున్నాయి…",
    pagesLoadFailed: "నమూనా పేజీలు లోడ్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
    stageLabel: "డెస్క్ స్టేటస్",
    stages: {
      NEW: "కొత్త కేసు",
      IN_REVIEW: "కోఆర్డినేటర్ చెక్ చేస్తున్నారు",
      HANDED_TO_FAMILY: "కుటుంబానికి ఇచ్చేశారు",
    },
    tabsLabel: "కేసు వివరాల ట్యాబ్‌లు",
    tabs: {
      overview: "సారాంశం & తర్వాతి పని",
      proof: "ఆధారాలు & పేజీలు",
      letter: "లేఖ / కుటుంబ నోట్",
      ask: "హక్‌ని అడగండి",
    },
    deskGuidanceTitle: "TPA డెస్క్ చేయవలసిన పని",
    deskGuidance: {
      REVIEW_REQUEST: "పాలసీ తేదీలు, రూల్స్ రిజెక్షన్‌కు విరుద్ధంగా ఉన్నాయి. కింద ఆధారాలు సరిచూసి, రివ్యూ లెటర్ సిద్ధం చేసి కుటుంబానికి ఇవ్వండి.",
      PAPER_REQUEST: "ముఖ్యమైన ఆధారం లేదు. కింద ఆసుపత్రి MRD, బీమా కంపెనీ/కుటుంబం ఎవరు ఏ పేపర్లు ఇవ్వాలో చూసి ముందు అవి సేకరించండి.",
      EXPLANATION: "తప్పుడు అప్పీల్ వేయకండి. నిరూపితమైన పాలసీ వివరాలతో కుటుంబానికి నిజాయితీగా వివరించి కుటుంబ నోట్ ఇవ్వండి.",
      NONE: "మరిన్ని పేపర్లు జోడించినా ఈ తనిఖీ పరిష్కారం కాదు. కింద ఉన్న కారణాన్ని కుటుంబంతో కలిసి చూడండి.",
    },
    roomSwitchTitle: "అడ్మిషన్ ముందే డబ్బులు ఆదా చేసే అవకాశం",
    roomSwitchBody: (otherRoom, savings) =>
      `రోజుకు ${otherRoom} గది పాలసీ లిమిట్‌లోనే ఉంది. అడ్మిట్ అయ్యే ముందే ఆ గది తీసుకుంటే సుమారు ${savings} కోత తప్పుతుంది.`,
    dutiesTitle: "ఎవరు ఏ పేపర్లు ఇవ్వాలి",
    hospitalDuties: "ఆసుపత్రి MRD / బిల్లింగ్ డెస్క్ ఇవ్వాల్సినవి",
    insurerDuties: "బీమా కంపెనీ / కుటుంబం ఇవ్వాల్సినవి",
    noMissingDuties: "ఏ పేపర్లూ తక్కువ లేవు — ఈ చెక్‌కు కావాల్సిన ఆధారాలన్నీ ఉన్నాయి.",
    proofSectionTitle: "బీమా కంపెనీ మాట vs పాలసీ ఆధారం",
    noPagesYet: "డాక్యుమెంట్ పేజీలు చూడటానికి సిద్ధంగా ఉన్నాయి.",
    openLetterCta: "లేఖ సిద్ధం చేయండి",
    noLetterNeeded: "ఈ కేసుకు లేఖ అవసరం లేదు.",
    caseClearedNotice: "అన్ని కేసులు మెమరీ నుండి తొలగించాం.",
    backToDesk: "డెస్క్ లిస్ట్‌కు వెనక్కి వెళ్లండి",
    liveUploadTitle: "రోగి లైవ్ పేపర్లు చెక్ చేయండి",
    liveUploadHelp: "చెక్ చేసే ముందే రోగి పేరు, ఫోన్, ఐడీ నంబర్లను నల్ల పెట్టెతో కప్పండి. ఫలితాలు ఈ ట్యాబ్ మెమరీలోనే ఉంటాయి.",
  },
};
