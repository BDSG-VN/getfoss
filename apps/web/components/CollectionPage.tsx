import { Advice } from "@/components/Advice";
import { Grid } from "@/components/AppTile";
import { JsonLd } from "@/components/JsonLd";
import { ensureRuntime } from "@/lib/admin/runtime";
import { COLLECTIONS, loadCollection, type CollectionId } from "@/lib/collections";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo";

const ADVICE: Record<CollectionId, { h: string; p: string }[]> = {
  "command-line": [
    { h: "Use one package manager", p: "Most of these tools can be installed in several ways. Choose one, such as Homebrew, winget, Cargo or your distribution’s own, and stay with it. Mixing them leaves two copies on your computer, and you may be running the older one." },
    { h: "Read a command before you paste it", p: "Install lines that download a script and run it straight away give that script all your rights. Open the address in a browser first and look through it, or use a package instead." },
    { h: "Learn one at a time", p: "A new terminal tool pays off once your fingers know it. Pick one that replaces something you do daily, and read its built-in help before adding the next." },
  ],
  "agent-skills": [
    { h: "Treat a skill like a program", p: "The instructions in a skill steer an agent that can edit files and run commands for you. Read SKILL.md and every script next to it, and look for anything that sends data elsewhere or asks for keys." },
    { h: "Start in a small project", p: "Try the skill in a test folder under version control. You can then see exactly what it changed and undo it." },
    { h: "Fewer skills work better", p: "Agents choose a skill by its description, and overlapping ones confuse that choice. Remove those you don’t use, and check for updates now and then, because a copied folder does not update itself." },
  ],
};

export async function CollectionPage({ id, children }: { id: CollectionId; children: React.ReactNode }) {
  await ensureRuntime();
  const c = COLLECTIONS[id];
  const apps = await loadCollection(id);
  return (
    <>
      <JsonLd data={[itemListSchema(c.title, apps, c.path), breadcrumbSchema([{ name: "Home", path: "/" }, { name: c.title, path: c.path }])]} />
      <section className="sec" style={{ marginTop: 24 }}>
        <div className="sec-h"><h1>{c.title}</h1>{apps.length > 0 && <span style={{ fontSize: 14 }}>{apps.length} projects</span>}</div>
        <p className="cat-sub">{children}</p>
        <Grid apps={apps} bare empty="GitHub isn’t answering right now. Try again in a few minutes." />
      </section>
      <Advice title="Before you add one" points={ADVICE[id]} apps={apps} guides={["is-this-open-source-project-maintained", "verify-download-checksum-sha256"]} />
    </>
  );
}
