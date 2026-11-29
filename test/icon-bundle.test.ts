// Garde-fou de poids : importer UNE icône ne doit jamais embarquer le registre complet (régression vitrine BW : 57 ko → 762 ko).
import { build } from "esbuild";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function bundle(code: string) {
  const r = await build({
    stdin: { contents: code, resolveDir: root, loader: "ts" },
    bundle: true, minify: true, write: false, metafile: true, format: "esm", logLevel: "silent",
    external: ["react", "react-dom", "react/jsx-runtime", "react-qr-code", "react-router-dom", "libphonenumber-js"],
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const out = Object.values(r.metafile.outputs)[0];
  const phosphor = Object.keys(out.inputs).filter((f) => f.includes("@phosphor-icons/react") || f.includes("@phosphor-icons+react"));
  const phosphorBytes = Object.entries(out.inputs).filter(([f]) => phosphor.includes(f)).reduce((n, [, v]) => n + v.bytesInOutput, 0);
  return { bytes: out.bytes, phosphorBytes, phosphorModules: phosphor.length };
}

describe("sideEffects : les modules qui injectent leur feuille de style ne sont jamais élagués", () => {
  const web = resolve(root, "src/web");
  const injecting = () => readdirSync(web).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".d.ts") && readFileSync(resolve(web, f), "utf8").includes("document.head")).map((f) => `./dist/web/${f.replace(/\.tsx?$/, "")}.js`).sort();
  it("tout module qui écrit dans document.head est déclaré dans package.json (sinon le bundle de l'hôte perd le CSS de la coque, du tableau, des champs)", () => {
    const declared = (JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { sideEffects: boolean | string[] }).sideEffects;
    expect(Array.isArray(declared)).toBe(true);
    expect(injecting().filter((m) => !(declared as string[]).includes(m))).toEqual([]);
  });

  it("construit comme un hôte : la coque d'admin garde sa feuille de style dans le bundle", async () => {
    const r = await build({
      stdin: { contents: `import { AdminLayout } from "./src/web/entry-admin-shell"; console.log(AdminLayout);`, resolveDir: root, loader: "ts" },
      bundle: true, minify: true, write: false, format: "esm", logLevel: "silent", packages: "external",
    });
    expect(r.outputFiles[0]?.text ?? "").toContain("omni-shell-root");
  });
});

describe("poids du bundle : l'icône légère ne tire que le glyphe importé", () => {
  it("/icon + un glyphe Phosphor : moins de 25 ko", async () => {
    const r = await bundle(`import { Icon } from "./src/web/entry-icon"; import { Check } from "@phosphor-icons/react"; console.log(Icon, Check);`);
    expect(r.bytes).toBeLessThan(25_000);
    expect(r.phosphorBytes).toBeLessThan(20_000);
  });

  it("createIconSet avec 6 icônes : moins de 80 ko", async () => {
    const r = await bundle(`import { createIconSet } from "./src/web/entry-icon"; import { Check, Plus, Minus, X, ArrowLeft, ArrowRight } from "@phosphor-icons/react"; console.log(createIconSet({ a: Check, b: Plus, c: Minus, d: X, e: ArrowLeft, f: ArrowRight }));`);
    expect(r.bytes).toBeLessThan(80_000);
  });

  it("racine : importer un jeton (semantic, toneColor) n'embarque ni Phosphor ni le registre (sideEffects: false)", async () => {
    const r = await bundle(`import { semantic, toneColor } from "./src/index"; console.log(semantic, toneColor);`);
    expect(r.phosphorModules).toBe(0);
    expect(r.bytes).toBeLessThan(10_000);
  });

  it("repère : l'`Icon name` de la racine embarque tout le registre (compat, à éviter côté vitrine)", async () => {
    const r = await bundle(`import { Icon } from "./src/index"; console.log(Icon);`);
    expect(r.phosphorBytes).toBeGreaterThan(200_000);
  });
});
