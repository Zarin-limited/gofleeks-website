import { expect, test } from '@playwright/test'

const TERMS = ['Fleeks', 'Fleekin', 'Fleekers', 'Gofleekers']
const WIDTHS = [320, 360, 390, 768, 1024, 1440, 1920]

// The static test server has no API routes; by default there are no events, so no events section.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/events', route => route.fulfill({ json: { items: [] } }))
})

test('prerendered HTML contains the brand, every official term and the launch status', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('Gofleeks')
  for (const term of TERMS) expect(html).toContain(term)
  expect(html).toContain('Coming soon to Android')
  expect(html).toContain('ZARAIN LIMITED')
  expect(html).toMatch(/<html[^>]*lang="en"/)
})

test('metadata: title, description, share image, indexable with a canonical address', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Gofleeks: a new social app for photos, videos and music')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /social app/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png$/)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://gofleeksnow.com/')
})

test('no claims outside the confirmed launch scope', async ({ page }) => {
  await page.goto('/')
  const text = (await page.locator('body').innerText()).toLowerCase()
  for (const banned of ['end-to-end', 'encrypted', 'group chat', 'trending', 'download now', 'google play', 'available now', 'livestream', 'video call'])
    expect(text, `found "${banned}"`).not.toContain(banned)
})

test('one h1 named Gofleeks, sections in order', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Gofleeks')
  for (const term of TERMS) await expect(page.getByRole('heading', { level: 2, name: term, exact: true })).toBeVisible()
})

test('every in-page link points at an existing section', async ({ page }) => {
  await page.goto('/')
  const hrefs = await page.locator('a[href^="#"]').evaluateAll(as => as.map(a => a.getAttribute('href')!))
  expect(hrefs.length).toBeGreaterThan(0)
  for (const href of hrefs) await expect(page.locator(href), href).toHaveCount(1)
  const pages = await page.locator('a[href]:not([href^="#"])').evaluateAll(as => as.map(a => a.getAttribute('href')!))
  expect(pages.sort()).toEqual(['/child-safety', '/community-guidelines', '/delete-account', '/privacy', '/support', '/terms'])
  for (const path of pages) {
    const response = await page.request.get(path)
    expect(response.status(), path).toBe(200)
    expect(await response.text(), path).toContain('<article')
  }
})

test('the Go slider works from the keyboard and keeps the spelling', async ({ page }) => {
  await page.goto('/')
  // Wait until Nuxt has hydrated, so the slider is wired to the wordmark.
  await page.locator('[data-interactive]').waitFor()
  const slider = page.getByLabel('How loud is your Go?')
  await slider.focus()
  for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveValue('120')
  // Only the GO is drawn wider; FLEEKS and the spelling stay the same.
  await expect.poll(() => page.locator('#wordmark [data-stretch]').evaluateAll(els => els.map(e => e.getAttribute('data-stretch'))))
    .toEqual(['1.2'])
  await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Gofleeks')
})

test('reduced motion: no running animations, everything visible', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')
  const running = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)
  expect(running).toBe(0)
  for (const term of TERMS) {
    const heading = page.getByRole('heading', { name: term, exact: true })
    await heading.scrollIntoViewIfNeeded()
    const opacity = await heading.evaluate((el) => {
      let o = 1
      for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity)
      return o
    })
    expect(opacity, term).toBeGreaterThan(0.99)
  }
  // Scenes are not pinned with reduced motion: the page reads top to bottom.
  expect(await page.evaluate(() => document.documentElement.classList.contains('scenes-on'))).toBe(false)
  await context.close()
})

test('page works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  for (const term of TERMS) await expect(page.getByRole('heading', { name: term, exact: true })).toBeAttached()
  await expect(page.getByText('Soon. On Android.')).toBeAttached()
  await context.close()
})

for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    await page.goto('/')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    await context.close()
  })
}

// Each screen loads only its own hero photo: the upright crop below 720px, the wide one from 720px.
for (const [width, height, file] of [[320, 568, 'mobile'], [360, 640, 'mobile'], [390, 844, 'mobile'], [430, 932, 'mobile'], [719, 1024, 'mobile'], [720, 1024, 'desktop'], [1440, 900, 'desktop']] as const) {
  test(`hero photo at ${width}px is the ${file} crop, fills the width and leaves the slider usable`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height } })
    const page = await context.newPage()
    const images: string[] = []
    page.on('request', r => { if (r.url().includes('/images/hero/')) images.push(r.url()) })
    await page.goto('/')
    const photo = page.locator('.hero-photo')
    await expect(photo).toBeVisible()
    await expect.poll(() => images.length).toBeGreaterThan(0)
    expect(images.every(u => u.includes(file === 'mobile' ? '-mobile-' : '-desktop-')), images.join()).toBe(true)
    const box = await photo.boundingBox()
    const stage = await page.locator('#top .stage').boundingBox()
    expect(box?.width).toBe(width)
    // The header floats over the page, so the hero fills the first screen exactly and the photo's
    // bottom edge is the bottom of the screen: nothing of it waits below the fold.
    expect(stage?.y).toBe(0)
    expect((stage?.y ?? 0) + (stage?.height ?? 0)).toBeCloseTo(height, 0)
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeCloseTo(height, 0)
    // The logo starts below the header (bar and ticket), also once the event ticket has had time to show.
    await page.waitForTimeout(1500)
    const bar = await page.locator('header.site-header').boundingBox()
    const logo = await page.locator('#wordmark').boundingBox()
    expect(logo?.y ?? 0).toBeGreaterThanOrEqual((bar?.y ?? 0) + (bar?.height ?? 0))
    await expect(page.getByLabel('How loud is your Go?')).toBeEnabled()
    await context.close()
  })
}

test('touch targets in header and hero are at least 44px tall', async ({ page }) => {
  await page.goto('/')
  // Let the one-off page-load sequence finish (it scales elements in) before measuring.
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter(a => a.timeline === document.timeline && a.effect?.getComputedTiming().iterations !== Infinity)
    .map(a => a.finished)))
  for (const loc of [page.locator('header a:visible'), page.getByLabel('How loud is your Go?')]) {
    for (const el of await loc.all()) {
      const box = await el.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
  }
})

test('no console errors and no failed requests', async ({ page }) => {
  const problems: string[] = []
  page.on('console', m => m.type() === 'error' && problems.push(m.text()))
  page.on('requestfailed', r => problems.push(`failed: ${r.url()}`))
  page.on('response', r => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`))
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.mouse.wheel(0, 6000)
  await page.waitForTimeout(500)
  expect(problems).toEqual([])
})

for (const width of [320, 390, 1440]) {
  test(`big headings sit fully on screen once scrolled in (${width}px)`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 800 } })
    const page = await context.newPage()
    await page.goto('/')
    for (const name of ['Gofleekers', 'Fleekers', 'Soon. On Android.']) {
      const heading = page.getByRole('heading', { name, exact: true })
      // Scroll to the point where the heading's scene is fully played (about 70% through a pinned scene).
      await heading.evaluate((el) => {
        const scene = el.closest('[data-scene]') as HTMLElement | null
        if (!scene) return el.scrollIntoView({ block: 'center' })
        const top = scene.getBoundingClientRect().top + window.scrollY
        window.scrollTo(0, top + (scene.offsetHeight - window.innerHeight) * 0.7)
      })
      await page.waitForTimeout(400)
      const box = (await heading.boundingBox())!
      const textWidth = await heading.evaluate((el) => {
        const r = document.createRange(); r.selectNodeContents(el)
        const b = r.getBoundingClientRect(); return { left: b.left, right: b.right }
      })
      expect(box.height, name).toBeGreaterThan(0)
      expect(textWidth.left, `${name} left edge`).toBeGreaterThanOrEqual(0)
      expect(textWidth.right, `${name} right edge`).toBeLessThanOrEqual(width)
    }
    await context.close()
  })
}

test('pinned scenes play as the page scrolls', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const scene = page.locator('#fleeks')
  const progress = () => scene.evaluate(el => Number(getComputedStyle(el).getPropertyValue('--p')))
  expect(await progress()).toBe(0)
  await scene.evaluate((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo(0, top + (el.offsetHeight - window.innerHeight) / 2)
  })
  await expect.poll(progress).toBeGreaterThan(0.4)
  await expect.poll(progress).toBeLessThan(0.6)
})

test('phone mockups are labelled as concepts', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Concept illustration, not the final app.')).toHaveCount(2)
})

test('Gofleekers ring: tiles spread around the name', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  await page.locator('#gofleekers').evaluate((el) => {
    document.documentElement.style.scrollBehavior = 'auto'
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * 0.7)
  })
  await page.waitForTimeout(1200)
  const centres = await page.locator('#gofleekers .dot').evaluateAll(els => els.map((e) => {
    const b = e.getBoundingClientRect()
    return `${Math.round((b.x + b.width / 2) / 20)},${Math.round((b.y + b.height / 2) / 20)}`
  }))
  expect(centres.length).toBe(14)
  // Every tile sits in its own place on the ring (none stacked on another).
  expect(new Set(centres).size).toBe(14)
})

test('the colour field behind the glass keeps drifting', async ({ page }) => {
  await page.goto('/')
  const durations = await page.locator('.blob').evaluateAll(els => els.map(e => getComputedStyle(e).animationDuration))
  expect(durations.length).toBeGreaterThan(0)
  for (const d of durations) expect(parseFloat(d), d).toBeGreaterThan(5)
})

test('the colour field actually paints its colours', async ({ page }) => {
  await page.goto('/')
  const backgrounds = await page.locator('.blob').evaluateAll(els => els.map(e => getComputedStyle(e).backgroundImage))
  expect(backgrounds.length).toBeGreaterThan(0)
  // An invalid colour variable drops the whole gradient, which computes to "none".
  for (const b of backgrounds) expect(b).toMatch(/radial-gradient\(.*rgb/)
})

for (const [href, selector] of [['#fleeks', '#fleeks .copy.one'], ['#fleekers', '#fleekers .copy']] as const) {
  test(`the ${href} nav link lands on the scene's content, not a blank frame`, async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-interactive]').waitFor()
    const link = page.locator(`header a[href="${href}"]`)
    await expect(link).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(new RegExp(`${href}$`))
    await expect.poll(
      () => page.locator(selector).evaluate(el => Number(getComputedStyle(el).opacity)),
      { timeout: 5000 },
    ).toBeGreaterThan(0.9)
  })
}

test('opening the page at #fleekers starts on the scene content', async ({ page }) => {
  await page.goto('/#fleekers')
  await page.locator('[data-interactive]').waitFor()
  await expect.poll(
    () => page.locator('#fleekers .copy').evaluate(el => Number(getComputedStyle(el).opacity)),
    { timeout: 5000 },
  ).toBeGreaterThan(0.9)
})

test('the logo is the app\'s GOFLEEKS mark and wordmark, in the hero, header and footer', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('#wordmark')
  // Drawn from the app's logo geometry, not typed text in a web font.
  await expect(hero.locator('.brand-mark')).toBeVisible()
  await expect(hero.locator('[data-stretch]:visible')).toHaveCount(1)
  expect((await hero.innerText()).trim()).toBe('')
  const home = page.locator('header a[href="#top"]')
  await expect(home).toHaveAccessibleName('Gofleeks, back to the top')
  // The header carries the wordmark alone; the mark is already in the hero.
  await expect(home.locator('.wordmark')).toBeVisible()
  await expect(home.locator('.brand-mark')).toHaveCount(0)
  await expect(page.locator('footer.footer').getByRole('img', { name: 'Gofleeks' })).toBeVisible()
  await expect(page.locator('footer.footer')).toContainText(`© ${new Date().getFullYear()} ZARAIN LIMITED`)
})

test('the hero says what Gofleeks is before any scrolling', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('A new social app. Coming soon to Android.')).toBeInViewport()
})

test('pinned scenes are on from the first paint, before the app loads', async ({ page }) => {
  await page.route('**/_nuxt/**', route => route.abort())
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/scenes-on/)
})

test('Gofleekers ring: the glyphs stay upright while the ring turns', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  await page.locator('#gofleekers').evaluate((el) => {
    document.documentElement.style.scrollBehavior = 'auto'
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * 0.6)
  })
  await page.waitForTimeout(1200)
  const angles = await page.locator('#gofleekers .dot').evaluateAll(els => els.map((e) => {
    // Sum the rotation of the dot and the ring it sits in.
    const turn = (m: string) => (m === 'none' ? 0 : Math.atan2(new DOMMatrix(m).b, new DOMMatrix(m).a) * 180 / Math.PI)
    return turn(getComputedStyle(e).transform) + turn(getComputedStyle(e.parentElement!).transform)
  }))
  for (const a of angles) expect(Math.abs(((a + 540) % 360) - 180)).toBeLessThan(1)
})

test('both phones fit on screen below the header', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const vh = await page.evaluate(() => window.innerHeight)
  for (const [scene, share] of [['#fleeks', 0.2], ['#fleekers', 0.5]] as const) {
    await page.locator(scene).evaluate((el, f) => {
      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * f)
    }, share)
    await page.waitForTimeout(900)
    const box = (await page.locator(`${scene} .phone`).boundingBox())!
    expect(box.height, scene).toBeLessThanOrEqual(vh - 80)
    expect(box.y, `${scene} top`).toBeGreaterThanOrEqual(60)
  }
})

test('security headers are sent and the page breaks none of its own Content-Security-Policy rules', async ({ page }) => {
  const violations: string[] = []
  page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) violations.push(m.text()) })
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      ;(window as unknown as { __csp: string[] }).__csp ??= []
      ;(window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`)
    })
  })
  const res = await page.goto('/')
  const headers = res!.headers()
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['x-frame-options']).toBe('DENY')
  await page.mouse.wheel(0, 4000)
  await page.waitForTimeout(500)
  const fromPage = await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])
  expect([...violations, ...fromPage]).toEqual([])
})

test('waitlist: checks the address, sends it, then confirms', async ({ page }) => {
  const sent: unknown[] = []
  await page.route('**/api/waitlist', async (route) => {
    sent.push(route.request().postDataJSON())
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const input = page.getByLabel('Email address')
  await input.scrollIntoViewIfNeeded()
  await input.fill('not-an-email')
  await page.getByRole('button', { name: 'Join', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Please enter a valid email address.')
  expect(sent).toHaveLength(0)
  await input.fill('fan@example.com')
  await page.getByRole('button', { name: 'Join', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('You are on the list.')
  expect(sent).toEqual([expect.objectContaining({ email: 'fan@example.com', website: '' })])
})

test('waitlist: shows the server message when the list is not open yet', async ({ page }) => {
  await page.route('**/api/waitlist', route => route.fulfill({
    status: 503, json: { statusCode: 503, statusMessage: 'The waitlist is not open yet. Please try again soon.' },
  }))
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  await page.getByLabel('Email address').fill('fan@example.com')
  await page.getByRole('button', { name: 'Join', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('The waitlist is not open yet. Please try again soon.')
})

const EVENT = {
  id: '0193a000-0000-7000-8000-000000000001', title: 'Creators meetup', description: 'Meet other Gofleekers.',
  venue: 'Yaba, Lagos', startsAt: '2099-01-09T15:00:00Z', endsAt: '2099-01-09T18:00:00Z', spotsLeft: 3, full: false,
}

test('events: an event over several weeks shows both dates and stays open while it runs', async ({ page }) => {
  const day = 86_400_000
  const startsAt = new Date(Date.now() - 3 * day).toISOString()
  const endsAt = new Date(Date.now() + 60 * day).toISOString()
  await page.route('**/api/events', route => route.fulfill({
    json: { items: [{ ...EVENT, title: 'Voice Alive', startsAt, endsAt, spotsLeft: null }] },
  }))
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const section = page.locator('#events')
  const until = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'short' })
    .format(new Date(endsAt))
  await expect(section.getByText(`Open until ${until}`)).toBeVisible()
  await expect(section.getByText(/\d{4} to .*\d{4}/)).toBeVisible()
})

test('events: no section without events', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  await expect(page.locator('#events')).toHaveCount(0)
})

test('events: registers a guest and points them to their email for the code', async ({ page }) => {
  const sent: unknown[] = []
  await page.route('**/api/events', route => route.fulfill({ json: { items: [EVENT] } }))
  await page.route(`**/api/events/${EVENT.id}/register`, async (route) => {
    sent.push(route.request().postDataJSON())
    await route.fulfill({ json: { status: 'confirmed', created: true, emailed: true } })
  })
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const section = page.locator('#events')
  await expect(section.getByRole('heading', { name: 'Creators meetup' })).toBeVisible()
  await expect(section).toContainText('16:00–19:00, Lagos time')
  await expect(section).toContainText('3 spots left')
  await section.getByRole('button', { name: 'Register' }).click()
  await section.getByLabel('Your name').fill('Ada Obi')
  await section.getByLabel('Email address').fill('ada@example.com')
  await section.getByLabel('Email me Gofleeks news and future events').check()
  await section.getByRole('button', { name: 'Save my spot' }).click()
  await expect(section.getByRole('status')).toContainText('emailed your ticket code')
  await expect(section.getByRole('status')).toContainText('spam')
  expect(sent).toEqual([expect.objectContaining({ name: 'Ada Obi', email: 'ada@example.com', updatesOptIn: true, website: '' })])
})

test('events: a full event offers its waitlist', async ({ page }) => {
  await page.route('**/api/events', route => route.fulfill({ json: { items: [{ ...EVENT, spotsLeft: 0, full: true }] } }))
  await page.route(`**/api/events/${EVENT.id}/register`, route => route.fulfill({
    json: { status: 'waitlisted', created: true, emailed: true },
  }))
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const section = page.locator('#events')
  await section.getByRole('button', { name: 'Join the waitlist' }).click()
  await section.getByLabel('Your name').fill('Ada Obi')
  await section.getByLabel('Email address').fill('ada@example.com')
  await section.getByRole('button', { name: 'Join the waitlist' }).last().click()
  await expect(section.getByRole('status')).toContainText('on its waitlist')
})

test('events: a card stays short and links to its own page and poster', async ({ page }) => {
  await page.route('**/api/events', route => route.fulfill({
    json: { items: [{ ...EVENT, slug: 'creators-meetup', poster: '1735' }] },
  }))
  await page.route('**/api/events/*/poster*', route => route.fulfill({ status: 404, body: '' }))
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const section = page.locator('#events')
  await expect(section.getByRole('link', { name: /See more/ })).toHaveAttribute('href', '/events/creators-meetup')
  await expect(section.locator('.thumb img')).toHaveAttribute('src', `/api/events/${EVENT.id}/poster?v=1735`)
  // The description waits for the event page.
  await expect(section).not.toContainText('Meet other Gofleekers.')
  await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Events' })).toHaveAttribute('href', '/events')
})

test('events: no Events link and no See more without event pages', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Events' })).toHaveCount(0)
  await page.route('**/api/events', route => route.fulfill({ json: { items: [EVENT] } }))
  await page.reload()
  await page.locator('[data-interactive]').waitFor()
  await expect(page.locator('#events').getByRole('link', { name: /See more/ })).toHaveCount(0)
})

test('events: the Events page lists events, or says there are none', async ({ page }) => {
  await page.goto('/events')
  await expect(page.getByText('No events right now.')).toBeVisible()
  await page.route('**/api/events', route => route.fulfill({ json: { items: [{ ...EVENT, slug: 'creators-meetup' }] } }))
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Creators meetup' })).toBeVisible()
  await expect(page.getByRole('link', { name: /See more/ })).toHaveAttribute('href', '/events/creators-meetup')
})

test('events: the Events page shows the whole poster, or the date when it cannot load', async ({ page }) => {
  await page.route('**/api/events', route => route.fulfill({
    json: { items: [{ ...EVENT, slug: 'creators-meetup', poster: '1735' }] },
  }))
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="627"><rect width="1600" height="627" fill="orange"/></svg>'
  await page.route('**/api/events/*/poster*', route => route.fulfill({ contentType: 'image/svg+xml', body: svg }))
  await page.goto('/events')
  const poster = page.locator('.art img:not(.waiting)')
  await expect(poster).toBeVisible()
  const box = (await poster.boundingBox())!
  expect(box.width / box.height).toBeCloseTo(1600 / 627, 1)

  await page.route('**/api/events/*/poster*', route => route.fulfill({ status: 404, body: '' }))
  await page.reload()
  await expect(page.locator('.art')).toContainText('9 Jan')
  await page.getByRole('button', { name: 'Register' }).click()
  await expect(page.getByLabel('Your name')).toBeVisible()
  // The boxes keep to their columns, at any width.
  for (const width of [390, 700, 960, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const over = await page.locator('.field-row').evaluate(row => [...row.querySelectorAll('.f-field')]
      .some(f => f.querySelector('input')!.getBoundingClientRect().width > f.getBoundingClientRect().width + 1))
    expect(over).toBe(false)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('events: an audition event sends people to its page to apply', async ({ page }) => {
  await page.route('**/api/events', route => route.fulfill({
    json: { items: [{ ...EVENT, slug: 'voice-alive', form: 'audition' }] },
  }))
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  const section = page.locator('#events')
  await expect(section.getByRole('link', { name: 'Apply now' })).toHaveAttribute('href', '/events/voice-alive#apply')
  await expect(section.getByRole('button', { name: 'Register' })).toHaveCount(0)
})

test('events: the cancel link asks before it cancels', async ({ page }) => {
  const sent: unknown[] = []
  await page.route('**/api/events/cancel', async (route) => {
    sent.push(route.request().postDataJSON())
    await route.fulfill({ json: { eventTitle: 'Creators meetup' } })
  })
  await page.goto('/?cancel=abcdefghijklmnopqrstuvwx#events')
  await page.locator('[data-interactive]').waitFor()
  await expect(page.getByText('Cancel your spot?')).toBeVisible()
  expect(sent).toHaveLength(0)
  await page.getByRole('button', { name: 'Yes, cancel my spot' }).click()
  await expect(page.getByRole('status')).toHaveText('Your spot at Creators meetup is cancelled.')
  expect(sent).toEqual([{ token: 'abcdefghijklmnopqrstuvwx' }])
  expect(new URL(page.url()).search).toBe('')
})

for (const path of ['/privacy', '/terms', '/support']) {
  test(`${path} identifies the operator and shows no postal address`, async ({ page }) => {
    await page.goto(path)
    const article = page.getByRole('article')
    await expect(article).toContainText('ZARAIN LIMITED')
    await expect(article).not.toContainText('Oke-ola')
    await expect(article).not.toContainText(/business address/i)
    await expect(article).toContainText('corporate communication number +2348163989617 for our Nigeria-lagos office')
    await expect(article).not.toContainText('[To confirm')
    await expect(article).not.toContainText('{{')
  })
}
