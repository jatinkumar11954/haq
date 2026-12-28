import type { Language } from "./i18n";

export type AwarenessCard = {
  id: "waiting" | "roomRent" | "preExisting" | "privacy";
  title: string;
  body: string;
  tip: string;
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
  pipelineHeading: string;
  pipelineIntro: string;
  stages: (readModel: string, proofModel: string, threshold: string) => PipelineStage[];
};

// Hindi and Telugu need review by a fluent speaker before public launch.
export const AWARENESS_TEXT: Record<Language, AwarenessText> = {
  en: {
    rightsHeading: "Know your claim rights before you pay",
    rightsIntro: "Four policy rules that cause most surprise rejections and hospital billing shocks in India — and what to check first.",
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
        title: "Protect private IDs and stay in control",
        body: "Never hand over unredacted phone numbers or IDs where they are not needed. Use Haq’s on-device blackout tool, verify every quote, and send your own reply.",
        tip: "Haq stores zero claim data and never sends anything without you.",
      },
    ],
    pipelineHeading: "Core logic: Google Gemini agents + deterministic code",
    pipelineIntro: "Haq separates reading from deciding so AI can never hallucinate a date calculation, rupee deduction, or verdict.",
    stages: (readModel, proofModel, threshold) => [
      {
        id: "extract",
        role: "1. Reading Agent",
        tool: `${readModel} · Interactions API`,
        detail: "Reads uploaded page images with store: false into strict JSON: value, page number, and exact verbatim quote.",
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
    rightsHeading: "पैसे देने से पहले अपने क्लेम के अधिकार जानें",
    rightsIntro: "भारत में ज़्यादातर क्लेम खारिजी और अचानक बड़े अस्पताल बिल इन चार पॉलिसी नियमों की वजह से आते हैं।",
    cards: [
      {
        id: "waiting",
        title: "वेटिंग पीरियड पहली पॉलिसी से गिना जाता है",
        body: "लगातार कवर का समय पहली पॉलिसी शुरू होने की तारीख से जुड़ता है, आख़िरी रिन्यूअल से नहीं। कई क्लॉज़ में दुर्घटना पर वेटिंग पीरियड लागू नहीं होता।",
        tip: "पहली पॉलिसी का शेड्यूल और हर साल के रिन्यूअल की रसीद साथ रखें।",
      },
      {
        id: "roomRent",
        title: "कमरे के किराए की कटौती से सावधान रहें",
        body: "पॉलिसी सीमा से महँगा कमरा चुनने पर सिर्फ़ कमरे का अंतर नहीं कटता — सर्जन, ऑपरेशन थिएटर और नर्सिंग खर्च भी उसी अनुपात में कम हो सकते हैं।",
        tip: "कमरा चुनने से पहले ही भर्ती-पूर्व खर्च जाँच कर लें।",
      },
      {
        id: "preExisting",
        title: "पुरानी बीमारी के लिए तारीख वाला सबूत ज़रूरी है",
        body: "बीमारी पुरानी तभी मानी जाती है जब वह पॉलिसी शुरू होने से पहले की तय अवधि में पता चली हो या उसका इलाज हुआ हो।",
        tip: "चुनौती देने से पहले बीमा कंपनी से उस पुराने पर्चे की कॉपी माँगें।",
      },
      {
        id: "privacy",
        title: "निजी जानकारी सुरक्षित रखें और नियंत्रण अपने हाथ में रखें",
        body: "अपलोड से पहले हक़ के ब्लैकआउट टूल से नाम, फ़ोन और पहचान नंबर छिपाएँ। हर सबूत खुद मिलाएँ और पत्र खुद भेजें।",
        tip: "हक़ कोई डेटा सेव नहीं करता और आपकी ओर से कुछ नहीं भेजता।",
      },
    ],
    pipelineHeading: "मुख्य तकनीक: Google Gemini एजेंट + जाँचा हुआ कोड",
    pipelineIntro: "हक़ पढ़ने और फ़ैसला लेने का काम अलग रखता है ताकि AI कभी तारीख, रकम या नतीजे में अंदाज़ा न लगा सके।",
    stages: (readModel, proofModel, threshold) => [
      {
        id: "extract",
        role: "1. रीडिंग एजेंट",
        tool: `${readModel} · Interactions API`,
        detail: "store: false के साथ पन्नों की तस्वीरों से हर तथ्य, पन्ना नंबर और ठीक वही शब्द निकालता है।",
      },
      {
        id: "prove",
        role: "2. सबूत जाँच एजेंट",
        tool: `${proofModel} · Decisions API`,
        detail: `पहले कोड शब्दों की जाँच करता है, फिर प्रूफ़ मॉडल एक कॉल में हर दावे को स्कोर करता है (सीमा ≥ ${threshold})।`,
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
        detail: "सर्वर साबित तथ्यों पर सील लगाकर कागज़ तुरंत भूल जाता है। हर पत्र और जवाब दोहरी सुरक्षा जाँच से गुज़रता है।",
      },
    ],
  },
  te: {
    rightsHeading: "చెల్లించే ముందు మీ క్లెయిమ్ హక్కులను తెలుసుకోండి",
    rightsIntro: "భారత్‌లో చాలా క్లెయిమ్ తిరస్కరణలు, అకస్మాత్తుగా వచ్చే పెద్ద ఆసుపత్రి బిల్లులకు ఈ నాలుగు పాలసీ నియమాలే కారణం.",
    cards: [
      {
        id: "waiting",
        title: "వెయిటింగ్ పీరియడ్ మొదటి పాలసీ నుండి లెక్కిస్తారు",
        body: "విరామం లేని కవర్ సమయం మొదటి పాలసీ ప్రారంభ తేదీ నుండి గణిస్తారు, చివరి రెన్యువల్ నుండి కాదు. అనేక నిబంధనల్లో ప్రమాదాలకు మినహాయింపు ఉంటుంది.",
        tip: "మొదటి పాలసీ షెడ్యూల్, ప్రతి ఏడాది రెన్యువల్ రసీదులను కలిపి ఉంచండి.",
      },
      {
        id: "roomRent",
        title: "గది అద్దె నిష్పత్తి తగ్గింపును ముందే గమనించండి",
        body: "రోజువారీ పరిమితి కంటే ఖరీదైన గదిని ఎంచుకుంటే, గది తేడా మాత్రమే కాదు — సర్జన్, ఆపరేషన్ థియేటర్, నర్సింగ్ ఖర్చుల్లో కూడా తగ్గింపు పడుతుంది.",
        tip: "అడ్మిషన్ ముందే గది ఖర్చు తనిఖీ చేసి సరైన గదిని ఎంచుకోండి.",
      },
      {
        id: "preExisting",
        title: "పాత అనారోగ్య తిరస్కరణకు తేదీ ఉన్న ఆధారం కావాలి",
        body: "పాలసీ ప్రారంభానికి ముందు నిర్ణీత నెలల్లో గుర్తించినా లేదా చికిత్స చేసినా మాత్రమే పాత అనారోగ్యంగా లెక్కిస్తారు.",
        tip: "వాదించే ముందు బీమా కంపెనీ ఆధారంగా తీసుకున్న పాత రికార్డును అడగండి.",
      },
      {
        id: "privacy",
        title: "వ్యక్తిగత వివరాలు దాచి, నియంత్రణ మీ చేతిలో ఉంచండి",
        body: "అప్‌లోడ్ చేసే ముందు హక్ బ్లాక్అవుట్ టూల్‌తో పేరు, ఫోన్, గుర్తింపు నంబర్లు కప్పండి. ప్రతి వాక్యాన్ని సరిచూసి లేఖను మీరే పంపండి.",
        tip: "హక్ డేటా ఏదీ నిల్వ చేయదు, మీ తరపున ఏదీ పంపదు.",
      },
    ],
    pipelineHeading: "ప్రధాన లాజిక్: Google Gemini ఏజెంట్లు + పరీక్షించిన కోడ్",
    pipelineIntro: "చదవడం, నిర్ణయం తీసుకోవడం వేరు చేయడం వల్ల AI ఎప్పుడూ తేదీలు, రూపాయలు లేదా తీర్పును ఊహించదు.",
    stages: (readModel, proofModel, threshold) => [
      {
        id: "extract",
        role: "1. రీడింగ్ ఏజెంట్",
        tool: `${readModel} · Interactions API`,
        detail: "store: false తో పేజీ చిత్రాల నుండి ప్రతి అంశం, పేజీ నంబర్, ఖచ్చితమైన వాక్యాన్ని సేకరిస్తుంది.",
      },
      {
        id: "prove",
        role: "2. ఆధారాల తనిఖీ ఏజెంట్",
        tool: `${proofModel} · Decisions API`,
        detail: `ముందు కోడ్ వాక్యాన్ని తనిఖీ చేస్తుంది; తర్వాత ప్రూఫ్ మోడల్ ఒకే కాల్‌లో స్కోర్ చేస్తుంది (పరిమితి ≥ ${threshold}).`,
      },
      {
        id: "rules",
        role: "3. నియమాల కోడ్ ఇంజిన్",
        tool: "స్వచ్ఛమైన TypeScript · పైసల లెక్క",
        detail: "నెలలు, రెన్యువల్, గది అద్దె తగ్గింపులు, తుది నిర్ణయం కోడ్ మాత్రమే లెక్కిస్తుంది — AI ఎప్పుడూ నిర్ణయించదు.",
      },
      {
        id: "privacy",
        role: "4. జీరో-స్టోరేజ్ భద్రత",
        tool: "HMAC సీల్ · CSP · మెమరీ మాత్రమే",
        detail: "సర్వర్ నిరూపిత అంశాలకు సీల్ వేసి అప్‌లోడ్లను వెంటనే తొలగిస్తుంది. ప్రతి లేఖ, సమాధానం రెండు భద్రతా తనిఖీలు దాటుతుంది.",
      },
    ],
  },
};
