import { THEME, type Tone } from "@/config/theme";

export type Row = { name: string; expected: string; actual: string; ok: boolean };
export type Result = { title: string; tone: Tone; outcome: string; seconds: number; rows?: Row[]; notes?: string[]; text?: string; language?: string };
export type Section = { title: string; about: string; results: Result[] };

const escape = (text: string) => text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);
const MARK: Record<Tone, string> = { good: "✓", bad: "✕", warn: "!", info: "–" };

const table = (rows: Row[]) => `<div class="scroll"><table>
<thead><tr><th>Checked</th><th>Should be</th><th>Haq said</th></tr></thead>
<tbody>${rows.map(({ name, expected, actual, ok }) => `<tr${ok ? "" : ' class="miss"'}><td>${escape(name)}</td><td>${escape(expected)}</td><td>${ok ? "✓" : "✕"} ${escape(actual)}</td></tr>`).join("")}</tbody>
</table></div>`;

const card = ({ title, tone, outcome, seconds, rows, notes, text, language = "en" }: Result) => `<article class="${tone}">
<header><h3>${escape(title)}</h3><p class="outcome"><span aria-hidden="true">${MARK[tone]}</span> ${escape(outcome)}</p><p class="time">${seconds.toFixed(1)} seconds</p></header>
${text ? `<blockquote lang="${language}">${escape(text)}</blockquote>` : ""}
${notes?.length ? `<ul>${notes.map((note) => `<li>${escape(note)}</li>`).join("")}</ul>` : ""}
${rows ? `<details${rows.every(({ ok }) => ok) ? "" : " open"}><summary>${rows.filter(({ ok }) => ok).length} of ${rows.length} values match</summary>${table(rows)}</details>` : ""}
</article>`;

/** One self-contained page. Colours come from the app's own theme. */
export function reportPage({ standIn, when, sections }: { standIn: boolean; when: string; sections: Section[] }): string {
  const { color, size } = THEME;
  const all = sections.flatMap(({ results }) => results);
  const count = (tone: Tone) => all.filter((result) => result.tone === tone).length;
  const slowest = Math.max(...sections[0].results.map(({ seconds }) => seconds));
  const facts = [
    [String(count("good")), "passed"],
    [String(count("warn")), "safe, but look"],
    [String(count("bad")), "failed"],
    [`${slowest.toFixed(1)} s`, "slowest check (target: under 30)"],
  ];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Haq test report</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:${color.background};color:${color.text};font:1.0625rem/1.6 system-ui,sans-serif}
main{max-width:60rem;margin:auto;padding:2rem 1rem 4rem}
h1{font-size:${size.heading};line-height:1.15;margin:0}
h2{font-size:${size.title};margin:3rem 0 0}
h3{font-size:1.125rem;margin:0}
p{margin:.25rem 0}
.muted,.time,dt{color:${color.textMuted}}
.source{padding:.75rem 1rem;margin:1.25rem 0;font-weight:600;background:${standIn ? color.warnSoft : color.goodSoft};color:${standIn ? color.warn : color.good}}
dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:1rem;margin:0}
dl div{display:flex;flex-direction:column-reverse;justify-content:flex-end;border-top:2px solid ${color.text};padding-top:.5rem}
dd{margin:0;font-size:2rem;font-weight:700;font-variant-numeric:tabular-nums}
article{background:${color.surface};border:1px solid ${color.divider};padding:1rem;margin-top:1rem}
header{display:flex;flex-wrap:wrap;gap:.25rem 1rem;align-items:baseline}
header h3{flex:1 1 16rem}
.outcome{font-weight:700;padding:.125rem .625rem}
.good .outcome{background:${color.goodSoft};color:${color.good}}.bad .outcome{background:${color.badSoft};color:${color.bad}}
.warn .outcome{background:${color.warnSoft};color:${color.warn}}.info .outcome{background:${color.infoSoft};color:${color.info}}
blockquote{margin:1rem 0 0;padding:1rem;background:${color.background};white-space:pre-wrap;overflow-wrap:anywhere}
ul{margin:.75rem 0 0;padding-left:1.25rem}
summary{cursor:pointer;margin-top:.75rem;font-weight:600;padding:.5rem 0}
summary:focus-visible{outline:3px solid ${color.focus}}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;vertical-align:top;padding:.5rem;border-top:1px solid ${color.divider}}
.miss{background:${color.badSoft};color:${color.bad}}
</style></head><body><main>
<h1>Haq test report</h1>
<p class="muted">${escape(when)}. Made-up sample papers only.</p>
<p class="source">${standIn ? "Pretend Gemini. This tests the program, not the AI. Never show it as real AI." : "Real Gemini answered every check on this page."}</p>
<dl>${facts.map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
${sections.map(({ title, about, results }) => `<section><h2>${escape(title)}</h2><p class="muted">${escape(about)}</p>${results.map(card).join("")}</section>`).join("")}
</main></body></html>`;
}
