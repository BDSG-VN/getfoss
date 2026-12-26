import { catalogSimilar, categoriesOf } from "../catalog";
import { CATEGORIES } from "../categories";
import { bytes } from "../format";
import { fetchReadme, type App } from "../github";
import { PLATFORMS, PLATFORM_ORDER } from "../platforms";

/**
 * Collects what a project says about itself, so a write-up starts from facts. It does not write the text:
 * reworded READMEs are what search engines call scaled content, so publishing refuses the README's own sentences.
 */
export const readmeText = (fullName: string) => fetchReadme(...(fullName.split("/") as [string, string])).then(plain).catch(() => "");

/** Markdown and HTML out, one block per line. Headings keep their # and list items their "- ". */
const plain = (md: string) =>
  md.replace(/```[\s\S]*?```/g, "").replace(/<!--[\s\S]*?-->/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/!\[[^\]]*\]\[[^\]]*\]/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[*_`~]{1,3}(?=\S)|(?<=\S)[*_`~]{1,3}/g, "")
    .split("\n").map((l) => l.replace(/^\s*[*+-]\s+(\[[ x]\]\s*)?/i, "- ").replace(/[ \t]+/g, " ").trim()).join("\n");

const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const RUN = 7;

/** Lines that share a run of seven words with the README, or are one of its short lines unchanged. */
export function copiedLines(lines: string[], readme: string): string[] {
  const all = words(readme);
  const runs = new Set(all.map((_, i) => all.slice(i, i + RUN).join(" ")));
  const whole = new Set(readme.split("\n").map((l) => words(l).join(" ")).filter((l) => l.split(" ").length >= 4));
  return lines.filter((l) => {
    const w = words(l);
    if (whole.has(w.join(" "))) return true;
    for (let i = 0; i + RUN <= w.length; i++) if (runs.has(w.slice(i, i + RUN).join(" "))) return true;
    return false;
  });
}

export interface Draft { about: string; features: string; who: string; setup: string; compare: string; facts: string[]; intro: string[] }

export async function draftFor(app: App): Promise<Draft> {
  const lines = (await readmeText(app.fullName)).split("\n");
  // bullets under a "Features" heading, else the first list in the README
  const head = lines.findIndex((l) => /^#+ .*(feature|highlight|what (it|you) can|capabilit)/i.test(l));
  const bullets: string[] = [];
  let inList = false;
  for (const l of head >= 0 ? lines.slice(head + 1) : lines) {
    if (head >= 0 && /^#{1,2} /.test(l) && bullets.length) break;
    if (l.startsWith("- ") && l.length > 14 && l.length < 260) { bullets.push(l.slice(2)); inList = true; }
    else if (head < 0 && inList && l) break;
    if (bullets.length === 8) break;
  }
  const intro = lines.filter((l) => l.length > 80 && !/^(#|- |>|\|)/.test(l)).slice(0, 4).map((l) => l.slice(0, 500));

  const files = PLATFORM_ORDER.flatMap((p) => { const d = app.downloads?.[p]; return d?.file ? [{ p, d }] : []; });
  const cats = categoriesOf(app).filter((c) => c !== "other").map((c) => CATEGORIES[c].label);
  const others = catalogSimilar(app, 3).map((a) => a.name);
  const first = files[0];
  return {
    about: "TODO: in your own words, what it does and why someone would pick it.\n\nTODO: what surprised you when you used it, good or bad.",
    features: bullets.join("\n") || "TODO",
    who: "TODO",
    setup: [
      ...(first ? [`Download the ${PLATFORMS[first.p].label} file from this page (${bytes(first.d.size)}) and install it.`] : []),
      ...(app.installs?.length ? [`Or install it with ${app.installs[0].manager}, using the command on this page.`] : []),
      "TODO: what to set up first after opening it",
    ].join("\n"),
    compare: others.length ? `TODO: when ${others.join(", ")} would be the better choice, and when this is.` : "TODO",
    facts: [
      `Platforms: ${files.map((f) => `${PLATFORMS[f.p].label} (${bytes(f.d.size)})`).join(", ") || "no installers"}`,
      `Licence: ${app.license || "none found"}`, `Newest version: ${app.version ?? "unknown"}, last change ${app.pushedAt.slice(0, 10)}`,
      ...(app.language ? [`Written in ${app.language}`] : []), ...(cats.length ? [`Categories: ${cats.join(", ")}`] : []), ...(others.length ? [`Similar on GetFoss: ${others.join(", ")}`] : []),
    ],
    intro,
  };
}
