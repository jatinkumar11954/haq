import type { Language } from "./i18n";

export type AwarenessCard = {
  id: "waiting" | "roomRent" | "preExisting" | "privacy";
  title: string;
  body: string;
  tip: string;
};

export type WhyHaqItem = {
  id: "pii" | "math" | "proof" | "honest";
  title: string;
  chatRisk: string;
  haqWay: string;
};

export type PipelineStage = {
  id: "extract" | "prove" | "rules" | "privacy";
  role: string;
  tool: string;
  detail: string;
};

export type AwarenessText = {
  rightsHeading: string;
  rightsIntro: string;
  cards: AwarenessCard[];
  whyHeading: string;
  whyIntro: string;
  chatLabel: string;
  haqLabel: string;
  whyItems: WhyHaqItem[];
  pipelineHeading: string;
  pipelineIntro: string;
  stages: (readModel: string, proofModel: string, threshold: string) => PipelineStage[];
};

export const AWARENESS_TEXT: Record<Language, AwarenessText> = {
  en: {
    rightsHeading: "Know your claim rights before you pay",
    rightsIntro: "Four policy rules behind most surprise claim rejections and big hospital bills in India — and what to check first.",
    cards: [
      {
        id: "waiting",
        title: "Waiting period starts on day one",
        body: "Continuous waiting time runs from your first policy start date, not your latest annual renewal. Many listed-condition clauses also exempt accidents.",
        tip: "Keep your first schedule and yearly renewal receipts together.",
      },
      {
        id: "roomRent",
        title: "Watch the room-rent proportionate trap",
        body: "Choosing a room above your daily cap (e.g., ₹8,000 vs ₹5,000) does not just add the room gap — it can cut 35–40% off surgeon, OT, and nursing bills.",
        tip: "Run a room cost check before admission, before choosing a room.",
      },
      {
        id: "preExisting",
        title: "Pre-existing rejections need dated proof",
        body: "An illness counts as pre-existing only if diagnosed or treated inside the policy’s look-back window before start. Insurers must cite dated medical records.",
        tip: "Ask for the exact record the insurer used before arguing the claim.",
      },
      {
        id: "privacy",
        title: "Remove personal details before checking",
        body: "Black out patient name, phone, and ID numbers right on your phone so only policy and bill context is sent. Verify every quote and send your own reply.",
        tip: "Haq stores zero claim data and never sends anything without you.",
      },
    ],
    whyHeading: "Why Haq — instead of pasting papers into ChatGPT or Gemini Chat?",
    whyIntro: "General chatbots are great for brainstorming, but health insurance claims involve private medical IDs, exact dates, rupee deductions, and legal wording where one hallucination hurts a family.",
    chatLabel: "Generic chatbot",
    haqLabel: "How Haq protects you",
    whyItems: [
      {
        id: "pii",
        title: "PII removed on-device — context only",
        chatRisk: "People upload full bills with names, phone numbers, and IDs into logged chat history.",
        haqWay: "On-device pixel blackout strips personal details first so only policy & bill context leaves your phone — zero login, zero database, store: false.",
      },
      {
        id: "math",
        title: "Code calculates dates & rupees, never AI",
        chatRisk: "Chatbots often miscount leap-year waiting months, renewal continuity, or room-rent proportionate shares.",
        haqWay: "Unit-tested TypeScript computes calendar months, whole-paise deductions, and the final verdict deterministically.",
      },
      {
        id: "proof",
        title: "Double proof gate & highlighted pages",
        chatRisk: "Can confidently invent a clause number or paraphrase a rule that is not actually in your policy.",
        haqWay: "Code checks every quote first, then calibrated proof scoring verifies each fact and highlights the exact line on your PDF page.",
      },
      {
        id: "honest",
        title: "Honest refusal & prompt-injection defense",
        chatRisk: "Agreeable chatbots draft weak appeals even when the insurer is right, and can be tricked by text inside scans.",
        haqWay: "Haq tells you plainly when a rejection looks valid (blocking dispute letters) and treats all paper text strictly as data.",
      },
    ],
    pipelineHeading: "Core logic: Google Gemini agents + deterministic code",
    pipelineIntro: "Haq separates reading from deciding so AI can never hallucinate a date calculation, rupee deduction, or verdict.",
    stages: (readModel, proofModel, threshold) => [
      {
        id: "extract",
        role: "1. Reading Agent",
        tool: `${readModel} · Interactions API`,
        detail: "Reads redacted page context with store: false into strict JSON: value, page number, and exact verbatim quote.",
      },
      {
        id: "prove",
        role: "2. Proof Verifier Agent",
        tool: `${proofModel} · Decisions API`,
        detail: `Plain code checks every quote first; then the proof model scores all claims in one call (cutoff ≥ ${threshold}).`,
      },
      {
        id: "rules",
        role: "3. Deterministic Rules Core",
        tool: "Pure TypeScript · Whole-Paise Math",
        detail: "Unit-tested rules compute calendar months, renewal gaps, room-rent deductions, and the verdict — AI never decides.",
      },
      {
        id: "privacy",
        role: "4. Zero-Storage Safety Gate",
        tool: "HMAC Seal · CSP Nonce · RAM Only",
        detail: "Server signs proven facts and drops uploads immediately. Drafted letters and answers pass double safety checks.",
      },
    ],
  },
  hi: {
    rightsHeading: "पैसे भरने से पहले अपने क्लेम के हक़ जानें",
    rightsIntro: "भारत में ज़्यादातर क्लेम रिजेक्ट होने और अचानक बड़े अस्पताल बिल आने के पीछे ये चार पॉलिसी नियम होते हैं — पहले इन्हें जाँचें।",
    cards: [
      {
        id: "waiting",
        title: "वेटिंग पीरियड पहली पॉलिसी से गिना जाता है",
        body: "लगातार कवर का समय आपकी पहली पॉलिसी की तारीख से जुड़ता है, आख़िरी रिन्यूअल से नहीं। कई नियमों में दुर्घटना (एक्सीडेंट) पर वेटिंग पीरियड लागू नहीं होता।",
        tip: "पहली पॉलिसी का पन्ना और हर साल की रिन्यूअल रसीद साथ रखें।",
      },
      {
        id: "roomRent",
        title: "महँगा कमरा चुनने से पूरा बिल कट सकता है",
        body: "पॉलिसी की सीमा से महँगा कमरा लेने पर सिर्फ़ कमरे का अंतर नहीं कटता — डॉक्टर, ऑपरेशन और नर्सिंग का खर्च भी उसी हिसाब से कट जाता है।",
        tip: "भर्ती से पहले और कमरा चुनने से पहले ही खर्च की जाँच कर लें।",
      },
      {
        id: "preExisting",
        title: "पुरानी बीमारी बताने के लिए तारीख वाला सबूत चाहिए",
        body: "कोई बीमारी पुरानी तभी मानी जाती है जब वह पॉलिसी शुरू होने से पहले तय समय में पता चली हो या उसका इलाज हुआ हो। बीमा कंपनी को पुराना पर्चा दिखाना होगा।",
        tip: "अपील करने से पहले बीमा कंपनी से वह पुराना मेडिकल रिकॉर्ड माँगें।",
      },
      {
        id: "privacy",
        title: "निजी जानकारी छिपाकर ही जाँच करें",
        body: "भेजने से पहले अपने फ़ोन पर ही मरीज़ का नाम, फ़ोन नंबर और पहचान नंबर काला कर दें ताकि सिर्फ़ काम की जानकारी जाए। हर सबूत खुद मिलाएँ और पत्र खुद भेजें।",
        tip: "हक़ कोई डेटा सेव नहीं करता और आपकी ओर से कुछ नहीं भेजता।",
      },
    ],
    whyHeading: "ChatGPT या Gemini चैट की जगह हक़ (Haq) क्यों?",
    whyIntro: "आम चैटबॉट सामान्य सवालों के लिए अच्छे हैं, लेकिन बीमा क्लेम में निजी मेडिकल पहचान, सटीक तारीखें और रुपयों का हिसाब होता है — जहाँ एक छोटी ग़लती परिवार पर भारी पड़ सकती है।",
    chatLabel: "आम चैटबॉट में जोखिम",
    haqLabel: "हक़ आपको कैसे सुरक्षित रखता है",
    whyItems: [
      {
        id: "pii",
        title: "निजी जानकारी फ़ोन पर ही हटती है — सिर्फ़ संदर्भ जाता है",
        chatRisk: "लोग नाम, फ़ोन और आईडी वाले पूरे बिल अपलोड कर देते हैं जो चैट हिस्ट्री में सेव रह जाते हैं।",
        haqWay: "हक़ का ब्लैकआउट टूल फ़ोन पर ही निजी पहचान हटा देता है ताकि सिर्फ़ पॉलिसी और बिल की ज़रूरी बात जाए — कोई लॉगिन नहीं, कोई डेटाबेस नहीं, store: false।",
      },
      {
        id: "math",
        title: "तारीख और रुपयों का हिसाब कोड करता है, AI नहीं",
        chatRisk: "चैटबॉट अक्सर वेटिंग पीरियड के महीने, लीप ईयर या कमरे के हिसाब से कटौती गलत जोड़ देते हैं।",
        haqWay: "जाँचा हुआ TypeScript कोड सटीक महीने, पूरे पैसे में हिसाब और आख़िरी फ़ैसला तय करता है।",
      },
      {
        id: "proof",
        title: "दोहरी सबूत जाँच और PDF पर पीला निशान",
        chatRisk: "चैटबॉट कई बार ऐसा क्लॉज़ या नियम बना देते हैं जो आपकी पॉलिसी में लिखा ही नहीं होता।",
        haqWay: "पहले कोड हर शब्द मिलाता है, फिर प्रूफ़ मॉडल स्कोर जाँचता है और आपके पन्ने पर ठीक वही लाइन हाइलाइट करता है।",
      },
      {
        id: "honest",
        title: "सच्ची सलाह और गलत निर्देशों से बचाव",
        chatRisk: "चैटबॉट बीमा कंपनी के सही होने पर भी कमज़ोर अपील लिख देते हैं और कागज़ में छिपे निर्देशों से भटक सकते हैं।",
        haqWay: "कंपनी सही लगे तो हक़ साफ़ बताता है (चुनौती पत्र नहीं बनाता) और कागज़ के हर शब्द को सिर्फ़ डेटा मानता है।",
      },
    ],
    pipelineHeading: "असली तकनीक: Google Gemini एजेंट + जाँचा हुआ कोड",
    pipelineIntro: "हक़ पढ़ने और फ़ैसला करने का काम अलग रखता है ताकि AI कभी तारीख, रकम या नतीजे में अंदाज़ा न लगाए।",
    stages: (readModel, proofModel, threshold) => [
      {
        id: "extract",
        role: "1. रीडिंग एजेंट",
        tool: `${readModel} · Interactions API`,
        detail: "निजी जानकारी हटे हुए पन्नों को store: false के साथ पढ़कर हर तथ्य, पन्ना नंबर और ठीक वही शब्द निकालता है।",
      },
      {
        id: "prove",
        role: "2. सबूत जाँच एजेंट",
        tool: `${proofModel} · Decisions API`,
        detail: `पहले कोड हर शब्द मिलाता है, फिर प्रूफ़ मॉडल एक कॉल में हर दावे को स्कोर करता है (सीमा ≥ ${threshold})।`,
      },
      {
        id: "rules",
        role: "3. नियम और गणित इंजन",
        tool: "शुद्ध TypeScript · पूरे पैसे में हिसाब",
        detail: "जाँचा हुआ कोड महीने, रिन्यूअल, कमरे की कटौती और फ़ैसला तय करता है — AI कभी फ़ैसला नहीं चुनता।",
      },
      {
        id: "privacy",
        role: "4. ज़ीरो-स्टोरेज सुरक्षा",
        tool: "HMAC सील · CSP · सिर्फ़ मेमोरी",
        detail: "सर्वर साबित तथ्यों पर सील लगाकर अपलोड तुरंत मिटा देता है। हर पत्र और जवाब दोहरी सुरक्षा जाँच से गुज़रता है।",
      },
    ],
  },
  te: {
    rightsHeading: "డబ్బులు కట్టే ముందు మీ క్లెయిమ్ హక్కులు తెలుసుకోండి",
    rightsIntro: "మన దగ్గర చాలా క్లెయిమ్‌లు రిజెక్ట్ అవ్వడానికి, అనుకోకుండా పెద్ద ఆసుపత్రి బిల్లులు రావడానికి ఈ నాలుగు పాలసీ రూల్స్ కారణం — ముందు ఇవి చెక్ చేయండి.",
    cards: [
      {
        id: "waiting",
        title: "వెయిటింగ్ పీరియడ్ మొదటి పాలసీ నుండే లెక్కిస్తారు",
        body: "గ్యాప్ లేకుండా ఉన్న పాలసీ కాలాన్ని మీ మొదటి పాలసీ తేదీ నుండే లెక్కిస్తారు, చివరి రెన్యువల్ నుండి కాదు. చాలా రూల్స్‌లో యాక్సిడెంట్‌లకు వెయిటింగ్ పీరియడ్ ఉండదు.",
        tip: "మొదటి పాలసీ కాపీ, ప్రతి ఏడాది రెన్యువల్ రసీదులు కలిపి ఉంచుకోండి.",
      },
      {
        id: "roomRent",
        title: "గది అద్దె ఎక్కువైతే మొత్తం బిల్లులో కోత పడుతుంది",
        body: "పాలసీ లిమిట్ కంటే ఎక్కువ అద్దె ఉన్న గదిని తీసుకుంటే, గది తేడా మాత్రమే కాదు — డాక్టర్, ఆపరేషన్ థియేటర్, నర్సింగ్ బిల్లుల్లో కూడా 35–40% దాకా కోత పడొచ్చు.",
        tip: "అడ్మిట్ అయ్యే ముందే, గది ఎంచుకునే ముందే ఖర్చు చెక్ చేసుకోండి.",
      },
      {
        id: "preExisting",
        title: "పాత జబ్బు అనడానికి తేదీ ఉన్న రికార్డ్ చూపించాలి",
        body: "పాలసీ తీసుకోవడానికి ముందు చెప్పిన నెలల్లో జబ్బు బయటపడినా లేదా ట్రీట్‌మెంట్ తీసుకున్నా మాత్రమే పాత జబ్బుగా లెక్కిస్తారు. కంపెనీ పాత రికార్డ్ చూపించాలి.",
        tip: "అప్పీల్ చేసే ముందు బీమా కంపెనీ ఏ పాత రికార్డ్ చూసిందో ఆ కాపీ అడగండి.",
      },
      {
        id: "privacy",
        title: "పేరు, ఫోన్ నంబర్ దాచి సురక్షితంగా చెక్ చేయండి",
        body: "అప్‌లోడ్ చేసే ముందే మీ ఫోన్‌లో పేరు, ఫోన్, ఐడీ నంబర్లను నల్లగా కప్పండి — అప్పుడు కేవలం పాలసీ వివరాలు మాత్రమే వెళ్తాయి. ఆధారాలు సరిచూసి మీరే పంపండి.",
        tip: "హక్ మీ డేటాను ఎక్కడా సేవ్ చేయదు, మీ తరపున ఏదీ పంపదు.",
      },
    ],
    whyHeading: "ChatGPT లేదా Gemini చాట్ బదులు హక్ (Haq) ఎందుకు?",
    whyIntro: "సాధారణ చాట్‌బాట్‌లు మామూలు ప్రశ్నలకు బాగుంటాయి, కానీ హెల్త్ ఇన్సూరెన్స్ క్లెయిమ్‌లో వ్యక్తిగత మెడికల్ వివరాలు, ఖచ్చితమైన తేదీలు, రూపాయల లెక్కలు ఉంటాయి — చిన్న పొరపాటు కూడా కుటుంబానికి నష్టం చేస్తుంది.",
    chatLabel: "సాధారణ చాట్‌బాట్‌లో రిస్క్",
    haqLabel: "హక్ మిమ్మల్ని ఎలా కాపాడుతుంది",
    whyItems: [
      {
        id: "pii",
        title: "వ్యక్తిగత వివరాలు ఫోన్‌లోనే తొలగిస్తాం — సందర్భాన్ని మాత్రమే పంపుతాం",
        chatRisk: "పేరు, ఫోన్ నంబర్, ఐడీలు ఉన్న పూర్తి బిల్లులను అప్‌లోడ్ చేస్తే అవి చాట్ హిస్టరీలో ఉండిపోతాయి.",
        haqWay: "ఫోన్‌లోనే బ్లాక్అవుట్ టూల్ వ్యక్తిగత వివరాలను చెరిపేసి కేవలం పాలసీ, బిల్లు వివరాలను మాత్రమే పంపుతుంది — లాగిన్ లేదు, డేటాబేస్ లేదు, store: false.",
      },
      {
        id: "math",
        title: "తేదీలు, రూపాయల లెక్క కోడ్ చేస్తుంది — AI కాదు",
        chatRisk: "చాట్‌బాట్‌లు తరచూ వెయిటింగ్ నెలలు, లీప్ ఇయర్ లేదా గది అద్దె కోత లెక్కల్లో తప్పులు చేస్తాయి.",
        haqWay: "పరీక్షించిన TypeScript కోడ్ ఖచ్చితమైన నెలలు, పైసలతో సహా బిల్లు లెక్క, తుది నిర్ణయాన్ని లెక్కిస్తుంది.",
      },
      {
        id: "proof",
        title: "రెండు దశల ఆధారాల తనిఖీ & పేజీపై పసుపు గుర్తు",
        chatRisk: "మీ పాలసీలో లేని క్లాజ్ నంబర్‌ను లేదా రూల్‌ను చాట్‌బాట్ ఊహించి చెప్పే అవకాశం ఉంది.",
        haqWay: "ముందు కోడ్ వాక్యాన్ని తనిఖీ చేసి, తర్వాత ప్రూఫ్ మోడల్ స్కోర్ ఇచ్చి, మీ PDF పేజీలో సరిగ్గా ఆ లైన్‌ను హైలైట్ చేస్తుంది.",
      },
      {
        id: "honest",
        title: "నిజాయితీగా చెప్పడం & తప్పుడు సూచనల నుండి రక్షణ",
        chatRisk: "బీమా కంపెనీ సరైనదే అయినా చాట్‌బాట్ అప్పీల్ రాసిస్తుంది; పేపర్లపై ఉన్న తప్పుడు టెక్స్ట్‌తో తప్పుదోవ పట్టవచ్చు.",
        haqWay: "రిజెక్షన్ సరైనదే అనిపిస్తే హక్ సూటిగా చెబుతుంది (అప్పీల్ లెటర్ ఇవ్వదు), పేపర్ టెక్స్ట్‌ను కేవలం డేటాగా మాత్రమే చూస్తుంది.",
      },
    ],
    pipelineHeading: "ప్రధాన లాజిక్: Google Gemini ఏజెంట్లు + పరీక్షించిన కోడ్",
    pipelineIntro: "చదవడం, నిర్ణయం తీసుకోవడం వేరుగా ఉంచడం వల్ల AI ఎప్పుడూ తేదీలు, డబ్బులు లేదా తీర్పును ఊహించి చెప్పదు.",
    stages: (readModel, proofModel, threshold) => [
      {
        id: "extract",
        role: "1. రీడింగ్ ఏజెంట్",
        tool: `${readModel} · Interactions API`,
        detail: "వ్యక్తిగత వివరాలు తీసేసిన పేజీలను store: false తో చదివి ప్రతి వివరం, పేజీ నంబర్, సరిగ్గా ఉన్న వాక్యాన్ని తీసుకుంటుంది.",
      },
      {
        id: "prove",
        role: "2. ఆధారాల తనిఖీ ఏజెంట్",
        tool: `${proofModel} · Decisions API`,
        detail: `ముందు కోడ్ వాక్యాన్ని సరిచూస్తుంది; తర్వాత ప్రూఫ్ మోడల్ ఒకే కాల్‌లో స్కోర్ ఇస్తుంది (కనీసం ≥ ${threshold}).`,
      },
      {
        id: "rules",
        role: "3. రూల్స్ & లెక్కల కోడ్",
        tool: "TypeScript · ఖచ్చితమైన పైసల లెక్క",
        detail: "నెలలు, రెన్యువల్, గది అద్దె కోత, తుది నిర్ణయం కోడ్ మాత్రమే లెక్కిస్తుంది — AI ఎప్పుడూ నిర్ణయించదు.",
      },
      {
        id: "privacy",
        role: "4. డేటా సేవ్ చేయని భద్రత",
        tool: "HMAC సీల్ · CSP · మెమరీ మాత్రమే",
        detail: "రుజువైన వివరాలకు సీల్ వేసి అప్‌లోడ్లను వెంటనే తొలగిస్తుంది. ప్రతి లేఖ, జవాబు రెండు భద్రతా తనిఖీలు దాటుతుంది.",
      },
    ],
  },
};
