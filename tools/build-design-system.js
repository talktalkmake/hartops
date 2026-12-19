#!/usr/bin/env node
'use strict'

// Builds design-system/index.html: every color, font, size and component the
// site uses, in one page. Colors and fonts are read from the @theme block in
// src/input.css, and components use the live styles.css, so the page always
// shows what the site really looks like. No npm, no Tailwind rebuild: the few
// rules only this page needs are in its own <style> block.
//
// Run: node tools/build-design-system.js

const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const css = fs.readFileSync(path.join(ROOT, 'src/input.css'), 'utf8')

// Every section has a permanent number (hc = Hart Ops component), and the Figma
// file uses the same ones. Never reuse or renumber: a removed section stays
// here with retired: true, and a new one goes at the end.
const COMPONENTS = [
	{ id: 'hc-001', title: 'Colors' },
	{ id: 'hc-002', title: 'Fonts' },
	{ id: 'hc-003', title: 'Text sizes' },
	{ id: 'hc-004', title: 'Spacing' },
	{ id: 'hc-005', title: 'Column widths' },
	{ id: 'hc-006', title: 'Corners and shadow' },
	{ id: 'hc-007', title: 'Section themes' },
	{ id: 'hc-008', title: 'Logo' },
	{ id: 'hc-009', title: 'Header' },
	{ id: 'hc-010', title: 'Footer' },
	{ id: 'hc-011', title: 'Button' },
	{ id: 'hc-012', title: 'Section heading' },
	{ id: 'hc-013', title: 'Testimonial' },
	{ id: 'hc-014', title: 'FAQ item' },
	{ id: 'hc-015', title: 'Timeline item' },
	{ id: 'hc-016', title: 'Labeled text' },
	{ id: 'hc-017', title: 'Article card' },
	{ id: 'hc-018', title: 'Form field' },
]

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)
if (!theme) throw new Error('No @theme block in src/input.css')
const tokens = [...theme[1].matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => ({ name, value: value.trim() }))

// What each color is for. A color missing from this list still shows, marked
// as having no use written down.
const COLOR_USE = {
	'--color-canary': 'Site header, and buttons on light sections',
	'--color-cream': 'Page background on Services and Blog, and text on dark buttons',
	'--color-butter': 'The Philosophy section',
	'--color-navy': 'Dark sections, and buttons on cream closing sections',
	'--color-ink': 'Body text, card borders, and buttons on navy',
	'--color-blue': 'Timeline circles and article numbers',
	'--color-blue-text': 'Text links. Use this, not blue, for small text',
	'--color-yellow': 'Links on navy, and the outline on a selected form field',
	'--color-dough': 'Same value as cream. Used by the cream closing sections',
	'--color-orange': 'Not used on the site',
	'--color-spooky-mulder': 'Not used on the site',
}
const FONT_USE = {
	'--font-heading': 'Headings, FAQ questions and testimonials',
	'--font-body': 'Body text, introductions, and the italic line above titles',
	'--font-meta': 'Buttons, labels, dates and the footer',
	'--font-ui': 'Photo captions and the word VERA',
}

const swatches = tokens.filter(t => t.name.startsWith('--color-')).map(t => `<li><div class="ds-swatch" style="background:${esc(t.value)}"></div>
<strong>${esc(t.name.replace('--color-', ''))}</strong><code>${esc(t.value)}</code><span>${esc(COLOR_USE[t.name] || 'No use written down yet')}</span></li>`).join('\n')

const fonts = tokens.filter(t => t.name.startsWith('--font-')).map(t => `<div class="ds-row"><div><strong>${esc(t.value.split(',')[0].replace(/"/g, ''))}</strong><code>${esc(t.name)}</code><span>${esc(FONT_USE[t.name] || 'No use written down yet')}</span></div>
<p style="font-family:${esc(t.value)};font-size:1.75rem;line-height:1.3;margin:0">Fix people and process leaks. 1234567890</p></div>`).join('\n')

// Name, use, the classes the site puts on it, sample text.
const SIZES = [
	['Page title', 'Services, Blog and articles', 'text-4xl md:text-6xl', 'h3', 'Hire More Outsiders'],
	['Homepage title', 'Homepage only', 'text-[2.6rem] md:text-[3rem]', 'h3', 'Tom Hart, a Profit Advisor'],
	['Section title', 'Most sections', 'text-[2rem] md:text-[2.3125rem]', 'h3', 'Fit Comes First'],
	['Small section title', 'Philosophy and Results', 'text-[1.6rem] md:text-[2rem]', 'h3', 'What You Can Expect'],
	['Article list title', 'Blog index', 'text-2xl md:text-4xl', 'h3', 'Hire More Outsiders'],
	['Step title', 'Timeline', 'text-[1.4rem] md:text-[1.8rem]', 'h3', 'You&rsquo;re Tired of Living This Way'],
	['Card title', 'Recent writing', 'text-xl md:text-2xl', 'h3', 'Hire More Outsiders'],
	['Line above titles', 'Every section', 'italic text-[1.5rem]', 'p', 'The Offering'],
	['Homepage introduction', 'Homepage only', 'text-[1.15rem]', 'p', 'Clients pay me to identify and fix people and process leaks.'],
	['Page introduction', 'Services, Blog and articles', 'text-lg md:text-xl', 'p', 'Clients pay me to identify and fix people and process leaks.'],
	['Body', 'Everything else', '', 'p', 'Clients pay me to identify and fix people and process leaks.'],
	['Date', 'Articles and page labels', 'font-meta uppercase tracking-[0.06em] text-sm text-ink/70', 'p', '30 September 2026'],
]
const sizes = SIZES.map(([name, use, cls, tag, sample]) => `<div class="ds-row"><div><strong>${name}</strong><span>${use}</span><code>${esc(cls || 'no class needed')}</code></div>
<${tag} class="${cls}" style="margin:0">${sample}</${tag}></div>`).join('\n')

const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 15, 16, 20, 22, 24]
const spacing = STEPS.map(n => `<li><code>${n}</code><span>${4.75 * n}px / ${4.25 * n}px</span><i style="width:${n * 0.25}rem"></i></li>`).join('\n')

const WIDTHS = [['1400px', 1400, 'Homepage hero, Philosophy and footer'], ['1100px', 1100, 'Services hero and blog index'], ['760px', 760, 'Most sections'], ['68ch', 689, 'Articles, about 68 characters a line'], ['420px', 420, 'Homepage portrait']]
const widths = WIDTHS.map(([w, px, use]) => `<li><span><strong>${w}</strong> ${use}</span><i style="width:${(px / 14).toFixed(1)}%"></i></li>`).join('\n')

const heading = (eyebrow, title) => `<p class="italic text-[1.5rem] m-0">${eyebrow}</p>
<h3 class="text-[2rem] md:text-[2.3125rem]">${title}</h3>`

const THEMES = [
	['White', 'bg-white', 'The homepage, and the top of every page'],
	['Butter', 'ds-butter', 'Philosophy only'],
	['Navy', 'theme-dark', 'Results and Contact. Links turn yellow'],
	['Cream', 'theme-mid', 'Closing calls to action. Services and Blog use cream behind everything'],
]
const themes = THEMES.map(([name, cls, use]) => `<div class="ds-panel ${cls}"><h3 class="text-[1.6rem] md:text-[2rem]">${name}</h3><p>${use}</p><a class="btn" href="#hc-007">Get in Touch</a></div>`).join('\n')

const BODY = {
	'hc-001': ['The colors defined in the site code, and where each is used.', `<ul class="ds-swatches">${swatches}</ul>`],
	'hc-002': ['Four families, all served from this site.', fonts],
	'hc-003': ['Resize the window to see the mobile sizes. They switch at 768px. Base text is 19px on desktop and 17px on mobile.', sizes],
	'hc-004': ['Each step is a quarter of the base text size, shown as desktop / mobile. Sections use 22 or 24 above and below on desktop, and 14 or 16 on mobile.', `<ul class="ds-steps">${spacing}</ul>`],
	'hc-005': ['Content sits centered in one of these widths. Bars are to scale with each other.', `<ul class="ds-widths">${widths}</ul>`],
	'hc-006': ['Cards and fields are slightly rounded, buttons fully. Shadows are hard, never blurred.', `<div class="ds-samples"><div><div class="ds-box rounded-md"></div><code>rounded-md</code></div><div><div class="ds-box" style="border-radius:999px"></div><code>.btn</code></div><div><div class="ds-box rounded-md shadow-[-8px_8px_0px_0px_rgba(0,0,0,.25)]"></div><code>shadow-[-8px_8px_0px_0px_rgba(0,0,0,.25)]</code></div></div>`],
	'hc-007': ['Every section is one solid color, and the theme sets its text and button colors.', `<div class="ds-grid2">${themes}</div>`],
	'hc-008': ['Dark ink only. 30px tall in the header.', `<img src="/assets/img/hart-ops-logo.svg" alt="Hart Ops" width="244" height="60">`],
	'hc-009': ['Stays at the top while the page scrolls, and holds only the logo.', `<div class="ds-frame"><div class="ds-header"><img src="/assets/img/hart-ops-logo.svg" alt="" width="122" height="30"></div></div>`],
	'hc-010': ['Takes the page background. The homepage version adds more links and a privacy note.', `<div class="ds-frame"><div class="ds-footer font-meta text-[0.9rem] tracking-[0.03em]"><span>&copy; Tom Hart</span><span class="uppercase">Home &nbsp; Blog</span></div></div>`],
	'hc-011': ['Hover over one to see the ring draw in. Colors follow the section theme.', `<div class="ds-grid3"><div class="ds-panel bg-white"><a class="btn" href="#hc-011">On light</a></div><div class="ds-panel theme-dark"><a class="btn" href="#hc-011">On navy</a></div><div class="ds-panel theme-mid"><a class="btn" href="#hc-011">On cream</a></div></div>`],
	'hc-012': ['An italic line, then the title. Opens almost every section.', `<div class="ds-grid2"><div class="ds-panel bg-white">${heading('The Offering', 'Fit Comes First')}</div><div class="ds-panel theme-dark">${heading('Say Hello', 'Drop-Ins Welcome')}</div></div>`],
	'hc-013': ['Used on navy sections.', `<div class="ds-panel theme-dark"><figure class="m-0 p-7 bg-white border rounded-md shadow-[-8px_8px_0px_0px_rgba(0,0,0,.25)]" style="color:#2B2C29"><blockquote class="m-0 font-heading italic text-2xl"><p class="m-0">A client testimonial goes here, in their own words.</p></blockquote><figcaption class="font-meta uppercase tracking-[0.05em] text-[0.95rem] mt-4">Name, role and company</figcaption></figure></div>`],
	'hc-014': ['Select a question to open it.', `<details class="px-6 py-4 mb-4 bg-white border rounded-md"><summary class="font-heading text-2xl">What does a Profit Advisor actually do?</summary><p class="mt-4 mb-0">The answer goes here, in a short paragraph.</p></details><details class="px-6 py-4 mb-4 bg-white border rounded-md" open><summary class="font-heading text-2xl">How do we start?</summary><p class="mt-4 mb-0">The answer goes here, in a short paragraph.</p></details>`],
	'hc-015': ['Numbers itself. The last step has no line under it.', `<ol class="timeline-list"><li><h3 class="m-0 mb-1 text-[1.4rem] md:text-[1.8rem]">You&rsquo;re Tired of Living This Way</h3><p class="m-0">Two or three lines explaining this step.</p></li><li><h3 class="m-0 mb-1 text-[1.4rem] md:text-[1.8rem]">The Next Step</h3><p class="m-0">Two or three lines explaining this step.</p></li></ol>`],
	'hc-016': ['The 12 principles in Philosophy, and the introduction to each result.', `<p class="m-0"><strong class="font-meta font-medium uppercase tracking-wide">Command by Intent</strong><br>Your people need to know how to make decisions without you in the room</p>`],
	'hc-017': ['Numbered on the homepage. Larger, with a Read link, on the blog.', `<div class="ds-card"><p class="ds-index">01</p><div><p class="font-meta uppercase tracking-[0.06em] text-sm text-ink/70 m-0">30 September 2026</p><h3 class="text-xl md:text-2xl">Hire More Outsiders</h3><p class="m-0">One or two sentences summing up the article.</p></div></div>
<article class="border-t border-ink/15 py-8 md:py-10"><p class="font-meta uppercase tracking-[0.06em] text-sm text-ink/70 mb-2">30 September 2026</p><h3 class="text-2xl md:text-4xl mb-3">Hire More Outsiders</h3><p>One or two sentences summing up the article.</p><a class="inline-block font-meta uppercase tracking-[2px] text-sm text-blue-text no-underline hover:underline" href="#hc-017">Read &rarr;</a></article>`],
	'hc-018': ['On navy only. Select the field to see its yellow outline.', `<div class="ds-panel theme-dark"><label class="field-label" for="ds-email">Your email</label><div class="relative offset z-0"><input class="z-50 relative input-field" id="ds-email" type="email" autocomplete="off" placeholder="sam@exampleco.com"></div></div>`],
}

const live = COMPONENTS.filter(c => !c.retired)
for (const c of live) if (!BODY[c.id]) throw new Error(`No content for ${c.id} ${c.title}`)

const index = live.map(c => `<li><a href="#${c.id}"><code>${c.id}</code> ${c.title}</a></li>`).join('\n')
const sections = live.map(c => `<section id="${c.id}">
<h2><a href="#${c.id}">${c.id}</a> ${c.title}</h2>
<p>${BODY[c.id][0]}</p>
${BODY[c.id][1]}
</section>`).join('\n\n')

const html = `<!doctype html>
<!-- Built by tools/build-design-system.js. Edit that file, not this one. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design System — Hart Ops</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/img/hart-ops-logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts/fonts.css">
<link rel="stylesheet" href="/styles.css">
<style>
  /* styles.css leaves out values no class uses, so set them all here. */
  :root { ${tokens.map(t => `${t.name}: ${t.value};`).join(' ')} }
  .ds { max-width: 1100px; margin: 0 auto; padding: 3.5rem 1.5rem; }
  .ds code { font: 0.75rem/1.5 ui-monospace, Consolas, monospace; overflow-wrap: anywhere; color: var(--color-ink); opacity: .8; }
  .ds ul { list-style: none; padding: 0; margin: 0; }
  .ds-title { background: var(--color-canary); }
  .ds-title .ds h1 { margin-bottom: .3em; }
  .ds-title .ds p { max-width: 40em; margin: 0; }
  .ds .ds-index-list { columns: 3 14rem; margin: 0 0 4rem; }
  .ds-index-list a { color: var(--color-blue-text); text-decoration: none; }
  .ds-index-list a:hover { text-decoration: underline; }
  .ds > section { margin-bottom: 5rem; scroll-margin-top: 5.5rem; }
  .ds > section > h2 { font-size: 2rem; border-bottom: 1px solid rgba(44,46,39,.15); padding-bottom: .4rem; margin-bottom: .6rem; }
  .ds > section > h2 a { display: block; font: 0.75rem/2 ui-monospace, Consolas, monospace; letter-spacing: 0; color: var(--color-blue-text); text-decoration: none; }
  .ds .ds-swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr)); gap: 1.5rem; }
  .ds-swatches li, .ds-row > div { display: flex; flex-direction: column; font-size: .85rem; }
  .ds-swatch { height: 6rem; border: 1px solid rgba(44,46,39,.15); border-radius: .375rem; margin-bottom: .5rem; }
  .ds-row { display: grid; gap: .75rem 2rem; padding: 1.25rem 0; border-top: 1px solid rgba(44,46,39,.15); align-items: center; }
  .ds-steps li { display: grid; grid-template-columns: 2rem 10rem 1fr; align-items: center; font-size: .85rem; }
  .ds-steps i { display: block; height: .8rem; background: var(--color-blue); }
  .ds-widths li { margin-bottom: 1rem; overflow: hidden; }
  .ds-widths i { display: block; max-width: 100%; height: 1.25rem; background: var(--color-butter); border: 1px solid var(--color-ink); }
  .ds-samples { display: grid; gap: 2rem; padding-left: 8px; }
  .ds-box { height: 5rem; border: 1px solid var(--color-ink); background: #fff; margin-bottom: 1rem; }
  .ds-grid2, .ds-grid3 { display: grid; gap: 1rem; }
  .ds-panel { padding: 2rem; border: 1px solid rgba(44,46,39,.15); }
  .ds-butter { background: var(--color-butter); }
  .ds-frame { border: 1px solid rgba(44,46,39,.15); }
  .ds-header { background: var(--color-canary); padding: 1rem; display: flex; justify-content: center; }
  .ds-footer { padding: 2rem; display: flex; justify-content: space-between; gap: 1rem; }
  .ds-card { display: grid; gap: .75rem; padding-bottom: 3rem; }
  .ds-card h3 { margin: 0 0 .4em; }
  .ds-index { font-family: var(--font-meta); font-weight: 500; letter-spacing: .08em; font-size: 2.25rem; line-height: 1; color: var(--color-blue); margin: 0; }
  @media (min-width: 768px) {
    .ds-row { grid-template-columns: 15rem 1fr; }
    .ds-samples, .ds-grid3 { grid-template-columns: repeat(3, 1fr); }
    .ds-grid2 { grid-template-columns: 1fr 1fr; }
    .ds-card { grid-template-columns: 4.5rem 1fr; column-gap: 2.5rem; }
    .ds-index { font-size: 2.75rem; }
  }
</style>
</head>
<body class="bg-white">
<header class="ds-title"><div class="ds">
<a href="/"><img src="/assets/img/hart-ops-logo.svg" alt="Hart Ops home" width="122" height="30"></a>
<h1 class="text-4xl md:text-6xl mt-6">Design System</h1>
<p class="text-lg md:text-xl">Every color, font, size and component on hartops.com. The numbers are permanent, and the Figma file uses the same ones.</p>
</div></header>
<main class="ds">
<ul class="ds-index-list">
${index}
</ul>

${sections}
</main>
</body>
</html>
`

fs.mkdirSync(path.join(ROOT, 'design-system'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'design-system/index.html'), html)
console.log(`Built design-system/index.html: ${live.length} sections, ${tokens.length} values from src/input.css`)
