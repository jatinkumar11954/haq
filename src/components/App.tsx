"use client";

import { useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/i18n";
import { AddPapers } from "./AddPapers";
import { Ask } from "./Ask";
import { ChatHelperDrawer } from "./ChatHelperDrawer";
import { Home } from "./Home";
import { Reply } from "./Reply";
import { Result } from "./Result";
import { SampleLabel } from "./SampleLabel";
import { Samples } from "./Samples";
import { useClaim } from "./useClaim";
import "@/app/claim.css";

type Claim = ReturnType<typeof useClaim>;

export function App() {
  const [language, setLanguage] = useState<Language>("en");
  const claim = useClaim(language);
  const { screen, goTo } = claim;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Moves keyboard and screen-reader users to the new screen's heading.
  const hasMoved = useRef(false);
  useEffect(() => {
    if (hasMoved.current) document.querySelector("h1")?.focus();
    hasMoved.current = true;
    window.scrollTo(0, 0);
  }, [screen]);

  if (screen === "samples") return <Samples language={language} onOpen={claim.trySample} onBack={() => goTo("home")} />;
  if (screen === "add") {
    return (
      <AddPapers
        language={language}
        pages={claim.pages}
        onPages={claim.updatePages}
        consent={claim.consent}
        onConsent={claim.setConsent}
        step={claim.step}
        error={claim.error}
        onCheck={claim.check}
        onDelete={claim.deleteClaim}
      />
    );
  }
  if (screen === "home" || !claim.result) {
    return <Home language={language} onLanguage={setLanguage} onStart={() => goTo("add")} onTrySample={() => goTo("samples")} />;
  }
  return (
    <>
      {claim.sample && <SampleLabel language={language} />}
      <CheckedClaim claim={claim} result={claim.result} language={language} />
    </>
  );
}

type CheckedClaimProps = { claim: Claim; result: NonNullable<Claim["result"]>; language: Language };

/** The three screens that need a finished check. */
function CheckedClaim({ claim, result, language }: CheckedClaimProps) {
  const { screen, goTo, error, isWriting } = claim;
  const { analysis, seconds } = result;
  const shared = { language, error, onDelete: claim.deleteClaim, onBack: () => goTo("result") };

  if (screen === "reply") {
    return (
      <>
        <Reply {...shared} analysis={analysis} reply={claim.reply} isWriting={isWriting} onEdit={claim.editReply} onRetry={claim.writeReply} />
        <ChatHelperDrawer
          language={language}
          exchanges={claim.exchanges}
          isSample={claim.sample !== null}
          isWaiting={isWriting}
          error={error}
          onAsk={claim.ask}
        />
      </>
    );
  }
  if (screen === "ask") {
    return <Ask {...shared} exchanges={claim.exchanges} isSample={claim.sample !== null} isWaiting={isWriting} onAsk={claim.ask} />;
  }
  return (
    <>
      <Result
        language={language}
        analysis={analysis}
        seconds={seconds}
        pages={claim.pages}
        onAddMore={claim.sample ? claim.leaveSample : () => goTo("add")}
        onReply={claim.writeReply}
        onAsk={() => goTo("ask")}
        onDelete={claim.deleteClaim}
      />
      <ChatHelperDrawer
        language={language}
        exchanges={claim.exchanges}
        isSample={claim.sample !== null}
        isWaiting={isWriting}
        error={error}
        onAsk={claim.ask}
      />
    </>
  );
}
