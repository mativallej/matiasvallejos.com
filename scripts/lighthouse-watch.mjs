#!/usr/bin/env node
// lighthouse-watch — la serie de Lighthouse, con la mediana en vez de una corrida.
//
// Por que mediana y no una corrida: midiendo este sitio el 2026-12-16, dos corridas
// seguidas sobre el MISMO build dieron performance 47 y 90. La diferencia no era el
// sitio: era que la primera compartia CPU con un `next build`. Una sola corrida de
// Lighthouse en una maquina de trabajo no es un dato, es un rumor.
//
//   node scripts/lighthouse-watch.mjs --base http://localhost:3123
//   node scripts/lighthouse-watch.mjs --runs 5 --json
//   node scripts/lighthouse-watch.mjs --append        # escribe la fila en measure/
//
// Necesita un build de produccion sirviendo en --base (`npm run build && npm run
// start`), y Chrome instalado. Lighthouse se baja con npx, no es dependencia.
//
// Lo que NO hace: decir si produccion mejoro. Esto mide un build local contra
// localhost. El numero que Google usa para rankear es el de campo (CrUX), que sale
// de usuarios reales y no de un laboratorio — ver docs/seo/ANTIPATRONES.md E1.

import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { argv, exit } from "node:process"

const args = argv.slice(2)
const flag = (n) => args.includes(`--${n}`)
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] ? args[i + 1] : d }

const BASE = opt("base", "http://localhost:3123").replace(/\/$/, "")
const RUNS = Number(opt("runs", 5))
const WATCH_FILE = "docs/seo/measure/lighthouse.md"

// Fijas a proposito, igual que los canarios de seo-watch: una URL por tipo de
// pagina. Una muestra elegida de nuevo cada corrida no se puede comparar con la
// anterior.
const PAGES = [
  { label: "home", path: "/" },
  { label: "post", path: "/la-marca-es-producto" },
  { label: "about", path: "/about" },
]

// Los cortes de Lighthouse para "bueno". No son opinion: son los de web.dev.
const GOOD = { lcp: 2500, tbt: 200, cls: 0.1, fcp: 1800 }

const median = (xs) => { const v = [...xs].sort((a, b) => a - b); return v[Math.floor(v.length / 2)] }

function runOnce(url, outDir, i) {
  const out = join(outDir, `r${i}.json`)
  execFileSync("npx", [
    "-y", "lighthouse@12", url,
    "--only-categories=performance,accessibility,best-practices,seo",
    "--form-factor=mobile", "--screenEmulation.mobile",
    "--output=json", `--output-path=${out}`,
    "--chrome-flags=--headless=new --no-sandbox", "--quiet",
  ], { stdio: "ignore" })
  const r = JSON.parse(readFileSync(out, "utf8"))
  return {
    perf: Math.round(r.categories.performance.score * 100),
    a11y: Math.round(r.categories.accessibility.score * 100),
    bp: Math.round(r.categories["best-practices"].score * 100),
    seo: Math.round(r.categories.seo.score * 100),
    fcp: r.audits["first-contentful-paint"].numericValue,
    lcp: r.audits["largest-contentful-paint"].numericValue,
    tbt: r.audits["total-blocking-time"].numericValue,
    cls: r.audits["cumulative-layout-shift"].numericValue,
    si: r.audits["speed-index"].numericValue,
    // El observado es el del trace real, sin el modelo de red de Lantern. Cuando
    // los dos se separan mucho, el que miente sobre el usuario es el simulado.
    lcpObserved: r.audits["metrics"].details.items[0].observedLargestContentfulPaint,
    bytes: Math.round(r.audits["network-requests"].details.items.reduce((s, x) => s + x.transferSize, 0) / 1024),
    scriptBytes: Math.round(r.audits["network-requests"].details.items
      .filter((x) => x.resourceType === "Script").reduce((s, x) => s + x.transferSize, 0) / 1024),
  }
}

const results = []
for (const page of PAGES) {
  const url = BASE + page.path
  const dir = mkdtempSync(join(tmpdir(), "lh-watch-"))
  try {
    const runs = []
    for (let i = 1; i <= RUNS; i++) runs.push(runOnce(url, dir, i))
    const keys = Object.keys(runs[0])
    const med = Object.fromEntries(keys.map((k) => [k, median(runs.map((r) => r[k]))]))
    results.push({ ...page, url, runs: runs.length, ...med })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

if (flag("json")) {
  console.log(JSON.stringify({ base: BASE, runs: RUNS, results }, null, 2))
} else {
  console.log(`Lighthouse · mediana de ${RUNS} corridas · ${BASE}\n`)
  for (const r of results) {
    console.log(`${r.label.padEnd(6)} perf ${String(r.perf).padStart(3)} · a11y ${String(r.a11y).padStart(3)} · bp ${String(r.bp).padStart(3)} · seo ${String(r.seo).padStart(3)}`)
    console.log(`       LCP ${Math.round(r.lcp)}ms (observado ${Math.round(r.lcpObserved)}ms) · TBT ${Math.round(r.tbt)}ms · CLS ${r.cls.toFixed(3)} · ${r.bytes}KB (${r.scriptBytes}KB de JS)`)
  }
}

// Las invariantes. Sale 1 si se rompe alguna, igual que seo-watch.
const broken = []
for (const r of results) {
  if (r.a11y < 100) broken.push(`${r.label}: accesibilidad ${r.a11y} (el corte es 100 — las fallas de axe son binarias y arreglables)`)
  if (r.seo < 100) broken.push(`${r.label}: SEO ${r.seo}`)
  if (r.bp < 100) broken.push(`${r.label}: best practices ${r.bp}`)
  if (r.tbt > GOOD.tbt) broken.push(`${r.label}: TBT ${Math.round(r.tbt)}ms > ${GOOD.tbt}ms`)
  if (r.cls > GOOD.cls) broken.push(`${r.label}: CLS ${r.cls.toFixed(3)} > ${GOOD.cls}`)
}

if (flag("append")) {
  const today = new Date().toISOString().slice(0, 10)
  const file = await readFile(WATCH_FILE, "utf8")
  const rows = results.map((r) =>
    `| ${today} | ${r.label} | ${r.perf} | ${r.a11y} | ${r.bp} | ${r.seo} | ${Math.round(r.lcp)} | ${Math.round(r.lcpObserved)} | ${Math.round(r.tbt)} | ${r.cls.toFixed(3)} | ${r.bytes} | ${r.scriptBytes} |`,
  ).join("\n")
  const marker = "## Lighthouse móvil"
  const i = file.indexOf(marker)
  if (i < 0) { console.error(`\nNo encontre la seccion "${marker}" en ${WATCH_FILE}`); exit(1) }
  const end = file.indexOf("\n\n", file.indexOf("|---", i))
  await writeFile(WATCH_FILE, file.slice(0, end) + "\n" + rows + file.slice(end))
  console.log(`\nAppendeado a ${WATCH_FILE}`)
}

if (broken.length) {
  console.error("\nInvariantes rotas:")
  for (const b of broken) console.error(`  - ${b}`)
  exit(1)
}
console.log("\nSin invariantes rotas.")
