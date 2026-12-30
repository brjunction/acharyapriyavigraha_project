/* Makes the printed Gurudeva calendar: a PDF on A4 pages, and its two pictures for the Downloads page.
   node tools/calendar/print.mjs 2027   (needs Playwright; the days come from src/lib/content/calendar-prepared.ts) */
import { createRequire } from "node:module"; import { readFileSync, writeFileSync, mkdirSync } from "node:fs"; import { fileURLToPath } from "node:url"; import path from "node:path";
import { CHECKED, FROM, TITHI, MASA, PREPARED } from "../../src/lib/content/calendar-prepared.ts";
import { MONTHS, KINDS, PHOTOS, kindOf, isHis, isoOf, moonOn, breakFast, longDate } from "../../src/lib/content/calendar-words.ts";
const req = createRequire(import.meta.url); const { chromium } = req("playwright"); const sharp = req("sharp");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."); const Y = +process.argv[2] || 2027; const L = { from: FROM, tithi: TITHI, masa: MASA };
const pics = {}; for (const id of [...PHOTOS.map((p) => p.id), "18"]) pics[id] = `data:image/jpeg;base64,${(await sharp(`${root}/public/photos/gallery/large/${id}.webp`).jpeg({ quality: 86, mozjpeg: true }).toBuffer()).toString("base64")}`;
const img = (id) => pics[id];
const logo = `data:image/png;base64,${readFileSync(`${root}/public/brand/icon-512.png`).toString("base64")}`;
const ev = PREPARED.filter((e) => e[0].startsWith(String(Y))); const on = (iso) => ev.filter((e) => e[0] === iso);
const moon = (t) => { const p = (t + 1) / 30, q = p > .5 ? 1 - p : p, rx = Math.abs(Math.cos(2 * Math.PI * q)) * 9; const f = t === 14, d = t === 29; return `<svg viewBox="-10 -10 20 20" class="mo"><circle r="9" fill="${f ? "#eab354" : "#f1e9dc"}" stroke="${d ? "#b9a88f" : "#dccdb4"}"/>${f || d ? "" : `<path ${p > .5 ? 'transform="scale(-1 1)"' : ""} d="M0-9A9 9 0 0 1 0 9A${rx.toFixed(2)} 9 0 0 ${q < .25 ? 0 : 1} 0-9z" fill="#eab354"/>`}</svg>`; };
const name = (e) => e[1] + (e[2] === "disappearance" && !/disappearance/.test(e[1]) ? ", disappearance" : e[2] === "appearance" && !/appearance/.test(e[1]) && /^Śrīla|Ācārya/.test(e[1]) ? ", appearance" : "");
const month = (m) => {
  const pad = new Date(Date.UTC(Y, m, 1)).getUTCDay(), n = new Date(Date.UTC(Y, m + 1, 0)).getUTCDate(), rows = Math.ceil((pad + n) / 7); let c = "";
  for (let i = 0; i < rows * 7; i++) { const d = i - pad + 1; if (d < 1 || d > n) { c += `<div class="no"></div>`; continue; } const iso = isoOf(Y, m, d), es = on(iso), mo = moonOn(iso, L);
    c += `<div class="${es.some((e) => isHis(e[1])) ? "his" : ""}"><p class="n"><b class="${i % 7 ? "" : "su"}">${d}</b>${mo ? moon(mo.t) : ""}</p>${es.map((e) => `<p class="e" style="color:${kindOf(e[2]).ink}">${name(e)}</p>`).join("")}</div>`; }
  const paran = ev.filter((e) => +e[0].slice(5, 7) === m + 1 && e[4]);
  return `<section class="pg"><div class="ph"><img src="${img(PHOTOS[m].id)}"></div><div class="r"><h2>${MONTHS[m]} <i>${Y}</i></h2><div class="w">${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d) => `<span>${d}</span>`).join("")}</div><div class="g" style="grid-template-rows:repeat(${rows},1fr)">${c}</div><p class="f">${paran.length ? `Break the fast: ${paran.map((e) => { const nx = isoOf(+e[0].slice(0, 4), +e[0].slice(5, 7) - 1, +e[0].slice(8) + 1); return `<b>${+nx.slice(8)} ${MONTHS[+nx.slice(5, 7) - 1]}</b> ${breakFast(e[4])}`; }).join("&ensp;·&ensp;")}` : ""}</p></div></section>`; };
const fasts = ev.filter((e) => e[3]);
const html = `<!doctype html><meta charset="utf-8"><title>Gurudeva calendar ${Y}</title><style>
@page{size:A4 landscape;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,sans-serif;color:#211a15;-webkit-print-color-adjust:exact}
.pg{width:297mm;height:209.9mm;display:flex;overflow:hidden;break-after:page;background:#fff}.pg:last-child{break-after:auto}
.ph{width:92mm;flex:none;padding:10mm 0 10mm 10mm}.ph img{width:100%;height:100%;object-fit:cover;object-position:50% 0;border-radius:3mm}
.r{flex:1;min-width:0;padding:10mm 10mm 8mm 8mm;display:flex;flex-direction:column}h2{font-size:27pt;font-weight:600;letter-spacing:-.03em;line-height:1}h2 i{font-style:normal;font-weight:400;color:#8a7d70}
.w{display:grid;grid-template-columns:repeat(7,1fr);margin-top:6mm;font-size:7.6pt;color:#6b6058}.w span{padding:0 0 1.6mm 1.6mm}
.g{flex:1;display:grid;grid-template-columns:repeat(7,1fr);gap:.25mm;background:#eadfce;border:.25mm solid #eadfce;border-radius:2.5mm;overflow:hidden}.g>div{background:#fff;padding:1.5mm 1.6mm;min-width:0;overflow:hidden}.g .no{background:#fdfaf5}.g .his{background:#fdebd0}
.n{display:flex;justify-content:space-between;align-items:center}.n b{font-size:11.5pt;font-weight:600}.n .su{color:#853500}.mo{width:3.6mm;height:3.6mm}.e{font-size:6.7pt;line-height:1.24;font-weight:500;margin-top:.8mm}
.f{min-height:6mm;padding-top:3mm;font-size:7.6pt;color:#5d534b}.f b{color:#211a15;font-weight:600}
.cv{background:linear-gradient(135deg,#fff,#fdf1de)}.cv .ph{width:142mm;padding:0}.cv .ph img{border-radius:0}.cv .r{justify-content:center;padding:0 20mm}.cv .lg{width:17mm;border-radius:4.4mm;margin-bottom:12mm}.cv h1{font-size:38pt;line-height:1.05;font-weight:600;letter-spacing:-.035em}.cv .y{font-size:60pt;font-weight:300;letter-spacing:-.04em;color:#853500;line-height:1.1;margin-top:3mm}.cv p{font-size:12pt;line-height:1.5;color:#5d534b;margin-top:8mm}
.ls{display:block;padding:11mm 14mm}.ls .c{columns:3;column-gap:9mm;margin-top:5mm}.ls li{list-style:none;break-inside:avoid;padding:1.15mm 0;border-bottom:.2mm solid #f0e7d9;font-size:7.4pt;line-height:1.32}.ls li b{font-weight:600;display:block}.ls li span{color:#5d534b}.ls .nt{position:static;margin-top:4mm;font-size:7.6pt;color:#5d534b;max-width:210mm;line-height:1.5}
</style><section class="pg cv"><div class="ph"><img src="${img("18")}"></div><div class="r"><img class="lg" src="${logo}"><h1>Gurudeva calendar</h1><div class="y">${Y}</div><p>Śrī Śrīmad Gour Govinda Swāmī<br>Taptajīvanam</p></div></section>${MONTHS.map((_, m) => month(m)).join("")}<section class="pg ls"><h2>Days of fasting <i>${Y}</i></h2><ul class="c">${fasts.map((e) => `<li><b>${longDate(e[0], false)}: ${e[1]}</b><span>${e[3]}${e[4] ? `<br>Break the fast the next day, ${breakFast(e[4])}` : ""}</span></li>`).join("")}</ul><p class="nt">Days and times are for Bhubaneswar, Odisha. In other places the sun rises at another time, so a fast can fall on another day. Please follow the calendar of your own temple. ${CHECKED ? "" : "The days were worked out by computer and have not been checked by a senior devotee yet. "}Corrections are shown at taptajivanam.vercel.app/resources/vaishnava-calendar</p></section>`;
mkdirSync(`${root}/public/calendar`, { recursive: true }); const tmp = "/tmp/gurudeva-calendar.html"; writeFileSync(tmp, html);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 1.4 }); await p.goto(`file://${tmp}`); await p.evaluate(() => document.fonts.ready);
const over = await p.evaluate(() => [...document.querySelectorAll(".g>div,.ls")].filter((d) => d.scrollHeight > d.clientHeight + 1).map((d) => d.textContent.slice(0, 80))); if (over.length) console.log("too long:", over);
await p.pdf({ path: `${root}/public/calendar/gurudeva-calendar-${Y}.pdf`, preferCSSPageSize: true, printBackground: true });
for (const [i, n] of [[0, "cover"], [9, "page"]]) await sharp(await p.locator(".pg").nth(i).screenshot()).webp({ quality: 84 }).toFile(`${root}/public/calendar/${n}.webp`);
await b.close();
