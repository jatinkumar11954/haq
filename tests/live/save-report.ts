import { execFile } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { reportPage, type Section } from "./report-page";

const FOLDER = "test-report";

/** Writes a new report page and opens it on a Mac. Add --no-open to only write it. */
export function saveReport({ standIn = false, name = "", sections }: { standIn?: boolean; name?: string; sections: Section[] }): string {
  const now = new Date();
  const when = now.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" });
  mkdirSync(FOLDER, { recursive: true });
  const file = `${FOLDER}/${now.toLocaleString("sv-SE").replace(" ", "-").replaceAll(":", "-")}${name}${standIn ? "-stand-in" : ""}.html`;
  writeFileSync(file, reportPage({ standIn, when, sections }));
  if (process.platform === "darwin" && !process.argv.includes("--no-open")) execFile("open", [file]);
  return file;
}
