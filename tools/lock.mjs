#!/usr/bin/env node
// =====================================================
//  Locks the anniversary site.
//  Reads   private/config.js, private/photos/*, private/music/*
//  Writes  docs/vault/  (everything encrypted with the code)
//
//  Usage:  node tools/lock.mjs            (asks for the code)
//          node tools/lock.mjs 10/12/2020
//  Needs Node 18 or newer. No packages to install.
// =====================================================
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import { webcrypto } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";
import readline from "node:readline";

const crypto = webcrypto;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PRIV = path.join(ROOT, "private");
const OUT = path.join(ROOT, "docs", "vault");
const ITER = 400000;
const IMG = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };
const AUD = { ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".aac": "audio/aac", ".ogg": "audio/ogg", ".wav": "audio/wav" };

// same rule as the site: letters and digits only, lower case ("10/12/2020" → "10122020")
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

function ask(q) {
  return new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(q, a => { rl.close(); res(a); });
  });
}

const code = norm(process.argv[2] ?? await ask("Code for the site (e.g. 10/12/2020): "));
if (code.length < 4) { console.error("That code is too short."); process.exit(1); }

const src = await readFile(path.join(PRIV, "config.js"), "utf8");
const ANNIV = vm.runInNewContext(src + "\n;ANNIV", {});

const salt = crypto.getRandomValues(new Uint8Array(16));
const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const enc = async bytes => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
};
// every locked file is a tiny script, so the page also works when opened straight from disk
const asScript = (id, bytes, extra = "") => `(window.__vault=window.__vault||{})[${JSON.stringify(id)}]=${extra}${JSON.stringify(Buffer.from(bytes).toString("base64"))};\n`;

await rm(OUT, { recursive: true, force: true });
await mkdir(path.join(OUT, "p"), { recursive: true });

// photos: private/photos/01.jpg (any listed extension, any letter case)
let have = [];
try { have = await readdir(path.join(PRIV, "photos")); } catch (e) {}
const found = [], missing = [];
for (let i = 0; i < ANNIV.photos.length; i++) {
  const p = ANNIV.photos[i];
  const want = String(p.file ?? String(i + 1).padStart(2, "0")).toLowerCase();
  const f = have.find(n => { const e = path.extname(n).toLowerCase(); return IMG[e] && path.basename(n, path.extname(n)).toLowerCase() === want; });
  if (!f) { p.enc = null; missing.push(want); continue; }
  const name = `p/${String(i + 1).padStart(2, "0")}.js`;
  await writeFile(path.join(OUT, name), asScript(name, await enc(await readFile(path.join(PRIV, "photos", f)))));
  p.enc = `vault/${name}`; p.type = IMG[path.extname(f).toLowerCase()];
  found.push(f);
}

// song: private/music/<name>
if (ANNIV.song) {
  const f = path.join(PRIV, "music", path.basename(ANNIV.song));
  try {
    await writeFile(path.join(OUT, "song.js"), asScript("song.js", await enc(await readFile(f))));
    ANNIV.songType = AUD[path.extname(f).toLowerCase()] || "audio/mpeg";
    ANNIV.song = "vault/song.js";
  } catch (e) { console.warn(`! Song not found: private/music/${path.basename(ANNIV.song)}`); ANNIV.song = ""; }
}

const meta = { v: 2, salt: Buffer.from(salt).toString("base64"), iter: ITER };
await writeFile(path.join(OUT, "data.js"),
  `(window.__vault=window.__vault||{}).meta=${JSON.stringify(meta)};\n` +
  asScript("data.js", await enc(new TextEncoder().encode(JSON.stringify({ v: 1, config: ANNIV })))));

console.log(`Locked: docs/vault (${found.length} photo${found.length === 1 ? "" : "s"}${ANNIV.song ? " + song" : ""}).`);
if (missing.length) console.log(`No photo yet for: ${missing.join(", ")} (those show an "Add a photo" placeholder).`);
console.log("Now commit and push (git add docs && git commit && git push).");
