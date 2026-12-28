# Haq: architecture and flows

These diagrams show the code as it is today. Dashed parts are planned and not built. Nothing is deployed yet, and real Gemini has not been tested.

To edit them, open [haq-architecture.drawio](diagrams/haq-architecture.drawio) in draw.io. It has one page for each picture. Export the pages again after a change.

## 1. System architecture

![Page images go from the family's phone to one stateless server, which asks Gemini to read and prove facts. Tested code decides the verdict.](diagrams/1-architecture.png)

## 2. What the family does

![The family adds papers, hides private details and agrees. Haq gives one of four verdicts, each with its own next step.](diagrams/2-user-flow.png)

## 3. How a verdict is decided

AI reads. Code decides. If any key fact fails, the answer is "we need more papers".

![Each fact must pass a code check and an AI proof check before the rules may use it.](diagrams/3-verdict.png)

## 4. One check, step by step

![The browser sends page images once. Later requests send only facts that the server has sealed.](diagrams/4-one-check.png)

## Where each part lives

| Part | Code |
|---|---|
| Screens and claim memory | `src/components`, mainly `useClaim.ts` |
| Page images, blackout, highlights | `src/lib/client`, `src/components/Blackout.tsx` |
| Dates, money, verdict, reply type | `src/lib/rules` |
| Reading, proof, writing, limits, seal | `src/lib/server` |
| Model names and proof threshold | `src/config/models.ts` |
| Limits | `src/config/limits.ts` |
| Sample demo | `src/lib/demo` |
