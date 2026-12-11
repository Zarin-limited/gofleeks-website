// Renders the favicon PNGs and the Open Graph image from the app's logo (app/brand/logo.json) and
// the self-hosted fonts. Run: node scripts/make-images.mjs  (needs Playwright's Chromium).
// Output goes to public/ (or to the folder given as the first argument).
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'

const out = process.argv[2] ?? 'public'
const logo = JSON.parse(readFileSync('app/brand/logo.json', 'utf8'))
const font = readFileSync('public/fonts/anybody-latin-var.woff2').toString('base64')
const face = `@font-face{font-family:A;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900;font-stretch:50% 150%}`
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const page = await browser.newPage()

async function shot(html, w, h, path) {
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(`<style>${face}html,body{margin:0}</style>${html}`)
  await page.evaluate(() => document.fonts.ready)
  writeFileSync(path, await page.screenshot({ type: 'png', omitBackground: false }))
}

const mark = (px, color) => `<svg width="${px}" height="${px}" viewBox="${logo.mark.viewBox}"><path d="${logo.mark.d}" fill="none" stroke="${color}" stroke-width="${logo.mark.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const [, , ww, wh] = logo.wordmark.viewBox.split(' ').map(Number)
const wordmark = (h, go, fleeks) => `<svg height="${h}" width="${(h * ww) / wh}" viewBox="${logo.wordmark.viewBox}"><path d="${logo.wordmark.go}" fill="${go}" fill-rule="evenodd"/><path d="${logo.wordmark.fleeks}" fill="${fleeks}" fill-rule="evenodd"/></svg>`
// Same as the app's launcher icon: the lemon mark on bottle.
const icon = (s) => `<div style="width:${s}px;height:${s}px;background:#16210B;border-radius:${s * 0.22}px;display:flex;align-items:center;justify-content:center">${mark(s * 0.66, '#D6F23A')}</div>`
await shot(icon(32), 32, 32, `${out}/favicon-32.png`)
await shot(icon(180), 180, 180, `${out}/apple-touch-icon.png`)
await shot(`<div style="width:1200px;height:630px;background:#D6F23A;color:#16210B;display:flex;flex-direction:column;justify-content:space-between;padding:64px 64px 56px;box-sizing:border-box;font-family:A">
  <div style="display:flex;align-items:center;gap:36px">${mark(190, '#16210B')}${wordmark(190, '#16210B', '#4E8A2E')}</div>
  <div style="display:flex;justify-content:space-between;align-items:flex-end;font-weight:800;font-stretch:70%;font-size:52px;line-height:1">
    <span>Post it. Say it.<br>Find your people.</span>
    <span style="background:#16210B;color:#D6F23A;border-radius:999px;padding:18px 30px;font-size:34px;font-stretch:80%">Coming soon to Android</span>
  </div></div>`, 1200, 630, `${out}/og-image.png`)
await browser.close()
console.log('images written')
