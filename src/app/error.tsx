"use client";

/** Shown if a screen breaks. The claim is already gone from memory, and no details are logged or shown. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <p className="brand">Haq</p>
      <h1>Something went wrong</h1>
      <p>Your papers were cleared from this page. Please start again.</p>
      <p lang="hi">कुछ गड़बड़ हो गई। आपके कागज़ इस पेज से हटा दिए गए हैं। कृपया फिर से शुरू करें।</p>
      <p lang="te">ఏదో తప్పు జరిగింది. మీ పత్రాలు ఈ పేజీ నుండి తొలగించబడ్డాయి. దయచేసి మళ్లీ మొదలుపెట్టండి.</p>
      <button className="primary" onClick={reset}>Start again · फिर शुरू करें · మళ్లీ మొదలు</button>
    </main>
  );
}
