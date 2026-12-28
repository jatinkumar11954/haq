import type { Language } from "./i18n";

export type HospitalToolsText = {
  sectionTitle: string;
  sectionSubtitle: string;
  roomSim: {
    title: string;
    subtitle: string;
    sumInsured: string;
    limitPercent: string;
    roomRent: string;
    stayDays: string;
    reducedCharges: string;
    exemptCharges: string;
    dailyLimit: string;
    payableRatio: string;
    familyShare: string;
    insurerShare: string;
    totalBill: string;
    savingsCallout: (savings: string, limit: string) => string;
    withinLimitNote: string;
    invalidInput: string;
  };
  waitSim: {
    title: string;
    subtitle: string;
    policyStart: string;
    admissionDate: string;
    requiredMonths: string;
    completedLabel: string;
    waitEndsLabel: string;
    monthsUnit: (n: number) => string;
    completeBadge: string;
    incompleteBadge: string;
    completeNote: string;
    incompleteNote: (ends: string) => string;
    invalidDates: string;
    graceTitle: string;
    dueDate: string;
    paidDate: string;
    graceDays: string;
    graceOk: (graceEnds: string) => string;
    graceExpired: (graceEnds: string) => string;
  };
  corePanel: {
    title: string;
    subtitle: string;
    readAgent: string;
    proofAgent: string;
    rulesEngine: string;
    privacyGuard: string;
    checkHealth: string;
    checking: string;
    healthOk: (ms: number) => string;
    healthFail: string;
    rulesDesc: string;
    privacyDesc: string;
  };
};

// Hindi and Telugu need review by a fluent speaker before public launch.
export const HOSPITAL_TOOLS_TEXT: Record<Language, HospitalToolsText> = {
  en: {
    sectionTitle: "Hospital self-sufficient TPA tools & Google AI core",
    sectionSubtitle: "Live calculators running Haq’s exact deterministic rules engine — plus direct visibility into the Google Gemini backend agents.",
    roomSim: {
      title: "Pre-admission room-rent simulator",
      subtitle: "Run a quick counselling estimate before admission using Haq’s whole-paise proportionate deduction rules.",
      sumInsured: "Sum insured (₹)",
      limitPercent: "Room limit (% of sum insured)",
      roomRent: "Chosen room rent (₹/day)",
      stayDays: "Expected stay (days)",
      reducedCharges: "Surgeon, OT & nursing (₹)",
      exemptCharges: "Medicines, implants & tests (₹)",
      dailyLimit: "Policy room limit / day",
      payableRatio: "Associated charges paid",
      familyShare: "Estimated family share",
      insurerShare: "Estimated insurer share",
      totalBill: "Total estimate",
      savingsCallout: (savings, limit) => `Switching to a room at or below ${limit}/day before admission avoids ${savings} in deductions.`,
      withinLimitNote: "Room is within policy limit — no room-rent proportionate deduction applies.",
      invalidInput: "Enter positive amounts for sum insured, limit %, room rent, and stay days.",
    },
    waitSim: {
      title: "Waiting-period continuity calculator",
      subtitle: "Check exact completed calendar months (including leap days and month-ends) before raising a TPA dispute.",
      policyStart: "First policy start date",
      admissionDate: "Hospital admission date",
      requiredMonths: "Waiting period (months)",
      completedLabel: "Completed full months",
      waitEndsLabel: "Waiting period ends",
      monthsUnit: (n) => `${n} months`,
      completeBadge: "Wait completed — denial looks wrong",
      incompleteBadge: "Wait unfinished — counsel family honestly",
      completeNote: "Continuous cover meets or exceeds the policy waiting period (assuming uninterrupted renewals).",
      incompleteNote: (ends) => `Do not submit an invalid dispute unless an accident exception applies. Wait ends on ${ends}.`,
      invalidDates: "Enter valid dates with admission on or after policy start.",
      graceTitle: "Renewal grace-period check",
      dueDate: "Renewal due date",
      paidDate: "Renewal paid date",
      graceDays: "Policy grace period",
      graceOk: (graceEnds) => `Paid within grace (ends ${graceEnds}) — waiting-period continuity stays intact.`,
      graceExpired: (graceEnds) => `Paid after grace ended (${graceEnds}) — insurer may treat cover as broken.`,
    },
    corePanel: {
      title: "Google AI agents & core logic status",
      subtitle: "Live models configured in src/config/models.ts — AI reads and verifies quotes while TypeScript rules decide.",
      readAgent: "Extraction & drafting agent",
      proofAgent: "Proof verification agent",
      rulesEngine: "Deterministic rules core",
      privacyGuard: "Zero-storage security guard",
      checkHealth: "Ping /api/health",
      checking: "Checking…",
      healthOk: (ms) => `Backend healthy (HTTP 200 · ${ms} ms · Cache-Control: no-store)`,
      healthFail: "Could not reach /api/health.",
      rulesDesc: "src/lib/rules — calendar months, renewal continuity, whole-paise deductions & reply gating.",
      privacyDesc: "On-device pixel blackout, HMAC-sealed facts, per-request CSP nonce, and zero disk/DB storage.",
    },
  },
  hi: {
    sectionTitle: "अस्पताल TPA के अपने टूल और Google AI कोर",
    sectionSubtitle: "हक़ के जाँचे हुए नियम इंजन पर चलने वाले लाइव कैलकुलेटर — और Google Gemini एजेंटों की सीधी स्थिति।",
    roomSim: {
      title: "भर्ती से पहले कमरा खर्च कैलकुलेटर",
      subtitle: "भर्ती से पहले परिवार को सही अनुमान दिखाने के लिए हक़ के पूरे पैसे वाले कटौती नियम चलाएँ।",
      sumInsured: "बीमा राशि (₹)",
      limitPercent: "कमरा सीमा (बीमा राशि का %)",
      roomRent: "चुना गया कमरा किराया (₹/दिन)",
      stayDays: "अनुमानित दिन",
      reducedCharges: "डॉक्टर, OT और नर्सिंग (₹)",
      exemptCharges: "दवाइयाँ, इम्प्लांट और जाँच (₹)",
      dailyLimit: "पॉलिसी कमरा सीमा / दिन",
      payableRatio: "डॉक्टर-OT बिल में बीमा हिस्सा",
      familyShare: "परिवार का अनुमानित हिस्सा",
      insurerShare: "बीमा कंपनी का अनुमानित हिस्सा",
      totalBill: "कुल अनुमान",
      savingsCallout: (savings, limit) => `भर्ती से पहले ${limit}/दिन या कम का कमरा चुनने से लगभग ${savings} की कटौती बच सकती है।`,
      withinLimitNote: "कमरा पॉलिसी सीमा में है — कमरे के किराए की कटौती नहीं लगेगी।",
      invalidInput: "बीमा राशि, सीमा %, किराया और दिनों के लिए सही संख्या लिखें।",
    },
    waitSim: {
      title: "वेटिंग पीरियड कैलकुलेटर",
      subtitle: "TPA अपील करने से पहले सटीक पूरे महीने (लीप डे और माह के अंत सहित) जाँचें।",
      policyStart: "पहली पॉलिसी शुरू होने की तारीख",
      admissionDate: "अस्पताल भर्ती की तारीख",
      requiredMonths: "वेटिंग पीरियड (महीने)",
      completedLabel: "पूरे हुए महीने",
      waitEndsLabel: "वेटिंग पीरियड कब पूरा होगा",
      monthsUnit: (n) => `${n} महीने`,
      completeBadge: "वेटिंग पीरियड पूरा — रिजेक्शन गलत लगता है",
      incompleteBadge: "वेटिंग पीरियड बाकी — परिवार को सही सलाह दें",
      completeNote: "बिना रुकावट रिन्यूअल होने पर वेटिंग पीरियड पूरा हो चुका है।",
      incompleteNote: (ends) => `दुर्घटना नियम न हो तो बेवजह अपील न भेजें। वेटिंग पीरियड ${ends} को पूरा होगा।`,
      invalidDates: "सही तारीखें चुनें (भर्ती की तारीख पॉलिसी शुरू होने के बाद हो)।",
      graceTitle: "रिन्यूअल ग्रेस पीरियड जाँच",
      dueDate: "रिन्यूअल की आख़िरी तारीख",
      paidDate: "भुगतान की तारीख",
      graceDays: "ग्रेस पीरियड",
      graceOk: (graceEnds) => `ग्रेस पीरियड (${graceEnds} तक) के अंदर भुगतान हुआ — लगातार कवर बना रहता है।`,
      graceExpired: (graceEnds) => `ग्रेस पीरियड (${graceEnds}) के बाद भुगतान हुआ — कवर में गैप माना जा सकता है।`,
    },
    corePanel: {
      title: "Google AI एजेंट और मुख्य लॉजिक स्थिति",
      subtitle: "src/config/models.ts में सेट लाइव मॉडल — AI पढ़ता और सबूत जाँचता है, TypeScript कोड फ़ैसला करता है।",
      readAgent: "रीडिंग और ड्राफ़्टिंग एजेंट",
      proofAgent: "सबूत जाँच एजेंट",
      rulesEngine: "नियम और गणित कोर",
      privacyGuard: "ज़ीरो-स्टोरेज सुरक्षा",
      checkHealth: "/api/health जाँचें",
      checking: "जाँच जारी…",
      healthOk: (ms) => `सर्वर सही चल रहा है (HTTP 200 · ${ms} ms · कोई कैश नहीं)`,
      healthFail: "/api/health से संपर्क नहीं हो सका।",
      rulesDesc: "src/lib/rules — पूरे महीने, रिन्यूअल जाँच, कमरे की कटौती और पत्र नियम।",
      privacyDesc: "फ़ोन पर निजी जानकारी ब्लैकआउट, HMAC सील, CSP नॉनस और ज़ीरो डेटाबेस।",
    },
  },
  te: {
    sectionTitle: "ఆసుపత్రి TPA డెస్క్ టూల్స్ & Google AI కోర్",
    sectionSubtitle: "హక్ ఖచ్చితమైన రూల్స్ కోడ్‌తో నడిచే లైవ్ కాలిక్యులేటర్లు — మరియు Google Gemini ఏజెంట్ల లైవ్ స్టేటస్.",
    roomSim: {
      title: "అడ్మిషన్ ముందు గది ఖర్చు కాలిక్యులేటర్",
      subtitle: "అడ్మిట్ అయ్యే ముందే కుటుంబానికి స్పష్టమైన బిల్లు అంచనా చూపడానికి హక్ పైసల లెక్క కోడ్ వాడండి.",
      sumInsured: "బీమా మొత్తం (₹)",
      limitPercent: "గది లిమిట్ (బీమా మొత్తంలో %)",
      roomRent: "ఎంచుకున్న గది అద్దె (₹/రోజు)",
      stayDays: "అంచనా రోజులు",
      reducedCharges: "డాక్టర్, OT, నర్సింగ్ (₹)",
      exemptCharges: "మందులు, ఇంప్లాంట్లు, టెస్టులు (₹)",
      dailyLimit: "పాలసీ గది లిమిట్ / రోజు",
      payableRatio: "డాక్టర్, OT బిల్లుల్లో బీమా చెల్లించే శాతం",
      familyShare: "కుటుంబ అంచనా వాటా",
      insurerShare: "బీమా కంపెనీ అంచనా వాటా",
      totalBill: "మొత్తం అంచనా",
      savingsCallout: (savings, limit) => `అడ్మిషన్ ముందే ${limit}/రోజు లోపు గదిని ఎంచుకుంటే సుమారు ${savings} కోత తప్పుతుంది.`,
      withinLimitNote: "గది పాలసీ లిమిట్‌లోనే ఉంది — గది అద్దె వల్ల ఎలాంటి కోత పడదు.",
      invalidInput: "బీమా మొత్తం, లిమిట్ %, గది అద్దె, రోజులకు సరైన సంఖ్యలు ఇవ్వండి.",
    },
    waitSim: {
      title: "వెయిటింగ్ పీరియడ్ కాలిక్యులేటర్",
      subtitle: "TPA అప్పీల్ చేసే ముందు పూర్తి క్యాలెండర్ నెలలను ఖచ్చితంగా లెక్కించండి.",
      policyStart: "మొదటి పాలసీ ప్రారంభ తేదీ",
      admissionDate: "ఆసుపత్రిలో చేరిన తేదీ",
      requiredMonths: "వెయిటింగ్ పీరియడ్ (నెలలు)",
      completedLabel: "పూర్తయిన నెలలు",
      waitEndsLabel: "వెయిటింగ్ పీరియడ్ ముగిసే తేదీ",
      monthsUnit: (n) => `${n} నెలలు`,
      completeBadge: "వెయిటింగ్ పూర్తయింది — రిజెక్షన్ తప్పుగా కనిపిస్తోంది",
      incompleteBadge: "వెయిటింగ్ పూర్తి కాలేదు — కుటుంబానికి స్పష్టంగా చెప్పండి",
      completeNote: "గ్యాప్ లేకుండా రెన్యువల్స్ ఉంటే వెయిటింగ్ పీరియడ్ పూర్తయినట్లే.",
      incompleteNote: (ends) => `యాక్సిడెంట్ మినహాయింపు లేకపోతే అప్పీల్ వేయకండి. వెయిటింగ్ పీరియడ్ ${ends}న పూర్తవుతుంది.`,
      invalidDates: "సరైన తేదీలు ఇవ్వండి (అడ్మిషన్ తేదీ పాలసీ ప్రారంభం తర్వాతే ఉండాలి).",
      graceTitle: "రెన్యువల్ గ్రేస్ పీరియడ్ చెక్",
      dueDate: "రెన్యువల్ గడువు తేదీ",
      paidDate: "చెల్లించిన తేదీ",
      graceDays: "గ్రేస్ పీరియడ్",
      graceOk: (graceEnds) => `గ్రేస్ పీరియడ్ (${graceEnds} వరకు) లోపే చెల్లించారు — కవర్ గ్యాప్ లేకుండా కొనసాగుతుంది.`,
      graceExpired: (graceEnds) => `గ్రేస్ పీరియడ్ (${graceEnds}) తర్వాత చెల్లించారు — కవర్‌లో గ్యాప్ పడినట్లు చూడవచ్చు.`,
    },
    corePanel: {
      title: "Google AI ఏజెంట్లు & ప్రధాన లాజిక్ స్టేటస్",
      subtitle: "src/config/models.ts లోని లైవ్ మోడళ్లు — AI చదువుతుంది, నిరూపిస్తుంది; TypeScript కోడ్ నిర్ణయిస్తుంది.",
      readAgent: "రీడింగ్ & డ్రాఫ్టింగ్ ఏజెంట్",
      proofAgent: "ఆధారాల తనిఖీ ఏజెంట్",
      rulesEngine: "రూల్స్ & లెక్కల కోడ్",
      privacyGuard: "డేటా సేవ్ చేయని భద్రత",
      checkHealth: "/api/health చెక్ చేయండి",
      checking: "చెక్ చేస్తున్నాం…",
      healthOk: (ms) => `బ్యాకెండ్ సిద్ధంగా ఉంది (HTTP 200 · ${ms} ms · no-store)`,
      healthFail: "/api/health ను చేరుకోలేకపోయాం.",
      rulesDesc: "src/lib/rules — నెలలు, రెన్యువల్, పైసల లెక్క కోతలు, లేఖ రూల్స్.",
      privacyDesc: "ఫోన్‌లోనే వ్యక్తిగత వివరాల బ్లాక్అవుట్, HMAC సీల్, CSP నాన్స్, జీరో డేటాబేస్.",
    },
  },
};
