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
    skipToContent: "डेस्क कार्यक्षेत्र पर जाएँ",
    title: "अस्पताल TPA और बिलिंग डेस्क",
    subtitle: "बीमा खारिजी की जाँच करें, भर्ती से पहले कमरे की कटौती पकड़ें, और परिवार को सबूत के साथ जवाब दें — बिना कोई डेटा सेव किए।",
    familyView: "परिवार व्यू",
    privacyBadge: "सिर्फ़ मेमोरी सेशन — बंद करते ही मिट जाएगा",
    newLiveCase: "+ मरीज़ के लाइव कागज़ जाँचें",
    clearDesk: "डेस्क अभी साफ़ करें",
    resetDemo: "4 डेमो केस लोड करें",
    demoBanner: "डेमो शिफ़्ट में 4 काल्पनिक अस्पताल केस लोड हैं (लाइव AI नहीं)। आप कभी भी लाइव कागज़ जाँच सकते हैं — सब कुछ सिर्फ़ ब्राउज़र मेमोरी में रहता है।",
    liveTag: "लाइव जाँच",
    sampleTag: "सहेजा नमूना · लाइव AI नहीं",
    departments: {
      surgery: "जनरल सर्जरी · कैशलेस खारिज",
      ophthalmology: "नेत्र विभाग · कैशलेस खारिज",
      medicine: "मेडिसिन · पुरानी बीमारी जाँच",
      preAdmission: "भर्ती-पूर्व · कमरा खर्च जाँच",
      liveDesk: "लाइव मरीज़ जाँच",
    },
    liveCaseTitle: (n) => `लाइव मरीज़ क्लेम #${n}`,
    kpis: {
      wrongful: "गलत खारिजी (समीक्षा हेतु)",
      costWarnings: "भर्ती-पूर्व खर्च चेतावनी",
      missingPapers: "अधूरे कागज़ वाले केस",
      validDenials: "सही खारिजी (परामर्श हेतु)",
      savingsNote: (amount) => `कमरा बदलने से ${amount} की बचत संभव`,
      exposureNote: (amount) => `परिवार पर ${amount} खर्च अनुमानित`,
    },
    filtersLabel: "शिफ़्ट कतार फ़िल्टर करें",
    filters: {
      ALL: "सभी केस",
      LOOKS_WRONG: "गलत खारिजी",
      COST_WARNING: "खर्च जाँच",
      NEED_MORE_PAPERS: "कागज़ कम हैं",
      LOOKS_VALID: "सही खारिजी",
    },
    searchLabel: "केस खोजें",
    searchPlaceholder: "टोकन, क्लॉज़ या बीमारी खोजें…",
    queueTitle: (shown, total) => `शिफ़्ट कतार (${total} में से ${shown})`,
    emptyQueue: "इस फ़िल्टर में कोई केस नहीं मिला। फ़िल्टर हटाएँ, 4 डेमो केस लोड करें, या लाइव कागज़ जाँचें।",
    loadPages: "हाइलाइट किए PDF पन्ने खोलें",
    loadingPages: "कागज़ के पन्ने लोड हो रहे हैं…",
    pagesLoadFailed: "नमूना पन्ने लोड नहीं हो सके। कृपया फिर कोशिश करें।",
    stageLabel: "डेस्क स्थिति",
    stages: {
      NEW: "नया केस",
      IN_REVIEW: "कोऑर्डिनेटर जाँच में",
      HANDED_TO_FAMILY: "परिवार को दिया गया",
    },
    tabsLabel: "केस विवरण टैब",
    tabs: {
      overview: "सारांश और डेस्क कदम",
      proof: "सबूत और पन्ने",
      letter: "पत्र / परिवार नोट",
      ask: "हक़ से पूछें",
    },
    deskGuidanceTitle: "TPA डेस्क के लिए सुझाया गया कदम",
    deskGuidance: {
      REVIEW_REQUEST: "पॉलिसी की तारीखें और क्लॉज़ खारिजी के खिलाफ़ हैं। नीचे सबूत जाँचें, समीक्षा पत्र तैयार करें और परिवार को भेजने के लिए दें।",
      PAPER_REQUEST: "ज़रूरी सबूत अधूरा है। नीचे अस्पताल MRD और बीमा कंपनी/परिवार के बीच कागज़ बाँटें — कागज़ जुड़े बिना चुनौती न दें।",
      EXPLANATION: "बेकार विवाद न उठाएँ। जाँचे हुए पॉलिसी सबूत के साथ परिवार को ईमानदारी से समझाएँ और परिवार नोट दें।",
      NONE: "अतिरिक्त कागज़ों से यह जाँच हल नहीं होगी। नीचे लिखा कारण परिवार के साथ देखें।",
    },
    roomSwitchTitle: "भर्ती से पहले बचत का अवसर",
    roomSwitchBody: (otherRoom, savings) =>
      `${otherRoom}/दिन का कमरा पॉलिसी सीमा में उपलब्ध है। भर्ती से पहले वह कमरा चुनने से लगभग ${savings} की कटौती बच सकती है।`,
    dutiesTitle: "कागज़ जुटाने की ज़िम्मेदारी",
    hospitalDuties: "अस्पताल MRD / बिलिंग डेस्क से लें",
    insurerDuties: "बीमा कंपनी / परिवार से लें",
    noMissingDuties: "कोई कागज़ कम नहीं — इस जाँच के सभी ज़रूरी तथ्य साबित हैं।",
    proofSectionTitle: "बीमा कंपनी का दावा बनाम पॉलिसी सबूत",
    noPagesYet: "दस्तावेज़ के पन्ने देखने के लिए तैयार हैं।",
    openLetterCta: "लेख तैयार करें",
    noLetterNeeded: "इस केस के लिए कोई पत्र लागू नहीं है।",
    caseClearedNotice: "सभी केस मेमोरी से मिटा दिए गए।",
    backToDesk: "डेस्क कतार पर वापस जाएँ",
    liveUploadTitle: "मरीज़ के लाइव कागज़ जाँचें",
    liveUploadHelp: "जाँच से पहले मरीज़ का नाम, फ़ोन और पहचान नंबर काले बॉक्स से छिपाएँ। नतीजे सिर्फ़ इस टैब की मेमोरी में रहते हैं।",
  },
  te: {
    skipToContent: "డెస్క్ పని ప్రదేశానికి వెళ్లండి",
    title: "ఆసుపత్రి TPA & బిల్లింగ్ డెస్క్",
    subtitle: "బీమా తిరస్కరణలను సరిచూడండి, అడ్మిషన్ ముందే గది ఖర్చు తగ్గింపులను గుర్తించండి, కుటుంబాలకు ఆధారాలతో సమాధానం ఇవ్వండి — డేటా నిల్వ లేకుండా.",
    familyView: "కుటుంబ వ్యూ",
    privacyBadge: "మెమరీ సెషన్ మాత్రమే — మూసివేస్తే తొలగిపోతుంది",
    newLiveCase: "+ రోగి లైవ్ పత్రాలు పరిశీలించండి",
    clearDesk: "డెస్క్ ఇప్పుడే ఖాళీ చేయండి",
    resetDemo: "4 డెమో కేసులు లోడ్ చేయండి",
    demoBanner: "డెమో షిఫ్ట్‌లో 4 కల్పిత ఆసుపత్రి కేసులు లోడ్ అయ్యాయి (లైవ్ AI కాదు). ఎప్పుడైనా లైవ్ పత్రాలు జోడించవచ్చు — అన్నీ బ్రౌజర్ మెమరీలో మాత్రమే ఉంటాయి.",
    liveTag: "లైవ్ తనిఖీ",
    sampleTag: "నమూనా · లైవ్ AI కాదు",
    departments: {
      surgery: "జనరల్ సర్జరీ · క్యాష్‌లెస్ తిరస్కరణ",
      ophthalmology: "కంటి విభాగం · క్యాష్‌లెస్ తిరస్కరణ",
      medicine: "మెడిసిన్ · పాత అనారోగ్య ప్రశ్న",
      preAdmission: "అడ్మిషన్ ముందు · గది ఖర్చు తనిఖీ",
      liveDesk: "లైవ్ రోగి తనిఖీ",
    },
    liveCaseTitle: (n) => `లైవ్ రోగి క్లెయిమ్ #${n}`,
    kpis: {
      wrongful: "తప్పు తిరస్కరణలు (సమీక్షకు)",
      costWarnings: "అడ్మిషన్ ముందు ఖర్చు హెచ్చరికలు",
      missingPapers: "పత్రాలు లేని కేసులు",
      validDenials: "సరైన తిరస్కరణలు (కౌన్సెలింగ్)",
      savingsNote: (amount) => `గది మార్పిడితో ${amount} ఆదా సాధ్యం`,
      exposureNote: (amount) => `కుటుంబ వాటా ${amount} అంచనా`,
    },
    filtersLabel: "షిఫ్ట్ క్యూ ఫిల్టర్ చేయండి",
    filters: {
      ALL: "అన్ని కేసులు",
      LOOKS_WRONG: "తప్పు తిరస్కరణలు",
      COST_WARNING: "ఖర్చు తనిఖీలు",
      NEED_MORE_PAPERS: "పత్రాలు లేవు",
      LOOKS_VALID: "సరైన తిరస్కరణలు",
    },
    searchLabel: "కేసులు వెతకండి",
    searchPlaceholder: "టోకెన్, క్లాజ్ లేదా అనారోగ్యం వెతకండి…",
    queueTitle: (shown, total) => `షిఫ్ట్ క్యూ (${total}లో ${shown})`,
    emptyQueue: "ఈ ఫిల్టర్‌కు కేసులు లేవు. ఫిల్టర్లు తొలగించండి, 4 డెమో కేసులు లోడ్ చేయండి లేదా లైవ్ పత్రాలు పరిశీలించండి.",
    loadPages: "హైలైట్ చేసిన PDF పేజీలు తెరవండి",
    loadingPages: "పత్రాల పేజీలు లోడ్ అవుతున్నాయి…",
    pagesLoadFailed: "నమూనా పేజీలు లోడ్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
    stageLabel: "డెస్క్ స్థితి",
    stages: {
      NEW: "కొత్త కేసు",
      IN_REVIEW: "కోఆర్డినేటర్ పరిశీలనలో",
      HANDED_TO_FAMILY: "కుటుంబానికి అందించారు",
    },
    tabsLabel: "కేసు వివరాల ట్యాబ్‌లు",
    tabs: {
      overview: "సారాంశం & డెస్క్ చర్య",
      proof: "ఆధారాలు & పేజీలు",
      letter: "లేఖ / కుటుంబ నోట్",
      ask: "హక్‌ని అడగండి",
    },
    deskGuidanceTitle: "TPA డెస్క్ సూచించిన చర్య",
    deskGuidance: {
      REVIEW_REQUEST: "పాలసీ తేదీలు, నిబంధనలు తిరస్కరణకు విరుద్ధంగా ఉన్నాయి. కింద ఆధారాలు చూసి, సమీక్ష లేఖ సిద్ధం చేసి కుటుంబానికి ఇవ్వండి.",
      PAPER_REQUEST: "ముఖ్యమైన ఆధారం లేదు. కింద ఆసుపత్రి MRD మరియు బీమా కంపెనీ/కుటుంబం మధ్య పత్రాల సేకరణను పంచండి.",
      EXPLANATION: "వ్యర్థమైన ఫిర్యాదు వేయవద్దు. నిరూపితమైన పాలసీ వివరాలతో కుటుంబానికి నిజాయితీగా వివరించి కుటుంబ నోట్ ఇవ్వండి.",
      NONE: "అదనపు పత్రాలు ఈ తనిఖీని పరిష్కరించలేవు. కింద ఉన్న కారణాన్ని కుటుంబంతో చూడండి.",
    },
    roomSwitchTitle: "అడ్మిషన్ ముందు ఆదా అవకాశం",
    roomSwitchBody: (otherRoom, savings) =>
      `రోజుకు ${otherRoom} గది పాలసీ పరిమితిలోనే అందుబాటులో ఉంది. అడ్మిషన్ ముందే దాన్ని ఎంచుకుంటే సుమారు ${savings} తగ్గింపులను నివారించవచ్చు.`,
    dutiesTitle: "పత్రాల సేకరణ విభజన",
    hospitalDuties: "ఆసుపత్రి MRD / బిల్లింగ్ డెస్క్ ఇవ్వాల్సినవి",
    insurerDuties: "బీమా కంపెనీ / కుటుంబం ఇవ్వాల్సినవి",
    noMissingDuties: "పత్రాలు ఏవీ లోపించలేదు — ఈ తనిఖీలోని ముఖ్య అంశాలన్నీ నిరూపించబడ్డాయి.",
    proofSectionTitle: "బీమా వాదన vs పాలసీ ఆధారం",
    noPagesYet: "పత్రాల పేజీలు చూడటానికి సిద్ధంగా ఉన్నాయి.",
    openLetterCta: "లేఖ సిద్ధం చేయండి",
    noLetterNeeded: "ఈ కేసుకు లేఖ వర్తించదు.",
    caseClearedNotice: "అన్ని కేసులు మెమరీ నుండి తొలగించబడ్డాయి.",
    backToDesk: "డెస్క్ క్యూకు వెనక్కి వెళ్లండి",
    liveUploadTitle: "రోగి లైవ్ పత్రాలు పరిశీలించండి",
    liveUploadHelp: "పరిశీలించే ముందు రోగి పేరు, ఫోన్, గుర్తింపు నంబర్లను నల్ల పెట్టెతో కప్పండి. ఫలితాలు ఈ ట్యాబ్ మెమరీలో మాత్రమే ఉంటాయి.",
  },
};
