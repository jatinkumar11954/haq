import type { ClaimText } from "@/lib/claim-text";
import type { CheckStep } from "@/lib/client/check-claim";

const ORDER: CheckStep[] = ["uploading", "reading", "checking"];

/** Shows which part of the check is running, so a wait of several seconds never looks stuck. */
export function CheckProgress({ step, text }: { step: CheckStep; text: ClaimText["steps"] }) {
  const current = ORDER.indexOf(step);
  return (
    <div className="checking">
      <p role="status" className="visually-hidden">{text[step]}</p>
      <progress aria-label={text[step]} />
      <ol aria-hidden="true">
        {ORDER.map((name, index) => (
          <li key={name} data-state={index < current ? "done" : index === current ? "now" : "later"}>{text[name]}</li>
        ))}
      </ol>
    </div>
  );
}
