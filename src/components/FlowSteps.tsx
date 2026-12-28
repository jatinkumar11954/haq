import type { ClaimText } from "@/lib/claim-text";

type StepKey = "add" | "result" | "next";
const ORDER: StepKey[] = ["add", "result", "next"];

export function FlowSteps({ current, text }: { current: StepKey; text: ClaimText["flowSteps"] }) {
  const currentIndex = ORDER.indexOf(current);
  return (
    <nav aria-label={text.label}>
      <ol className="stepper">
        {ORDER.map((step, index) => {
          const done = index < currentIndex;
          const active = index === currentIndex;
          return (
            <li
              key={step}
              aria-current={active ? "step" : undefined}
              data-done={done ? "true" : undefined}
            >
              <span className="step-num" aria-hidden="true">{index + 1}</span>
              <span>{text[step]}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
