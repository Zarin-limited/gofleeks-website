// Renders favicon PNGs and the Open Graph image from the self-hosted wordmark font.
// Run: node scripts/make-images.mjs  (needs Playwright's Chromium). Output goes to public/.
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'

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

const icon = (s) => `<div style="width:${s}px;height:${s}px;background:#D6F23A;border-radius:${s * 0.22}px;display:flex;align-items:center;justify-content:center;font:900 ${s * 0.62}px/1 A;font-stretch:110%;color:#16210B;letter-spacing:-0.04em">Go</div>`
await shot(icon(32), 32, 32, 'public/favicon-32.png')
await shot(icon(180), 180, 180, 'public/apple-touch-icon.png')
await shot(`<div style="width:1200px;height:630px;background:#D6F23A;color:#16210B;display:flex;flex-direction:column;justify-content:space-between;padding:56px 64px;box-sizing:border-box;font-family:A">
  <div style="font-weight:900;font-size:230px;line-height:.85;letter-spacing:-0.04em"><span style="font-stretch:130%">Go</span><span style="font-stretch:60%">fleeks</span></div>
  <div style="display:flex;justify-content:space-between;align-items:flex-end;font-weight:800;font-stretch:70%;font-size:52px;line-height:1">
    <span>Post it. Say it.<br>Find your people.</span>
    <span style="background:#16210B;color:#D6F23A;border-radius:999px;padding:18px 30px;font-size:34px;font-stretch:80%">Coming soon to Android</span>
  </div></div>`, 1200, 630, 'public/og-image.png')
await browser.close()
console.log('images written')
