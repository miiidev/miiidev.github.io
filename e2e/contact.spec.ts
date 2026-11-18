import { expect, test, type Page } from '@playwright/test';

const FORMSPREE = 'https://formspree.io/f/**';

/** Never reach the real service from tests: answer for it. */
const answerFormspree = (page: Page, status: number | 'offline') =>
  page.route(FORMSPREE, (route) =>
    status === 'offline' ? route.abort('internetdisconnected') : route.fulfill({ status, contentType: 'application/json', body: '{}' }),
  );

const openTicket = async (page: Page) => {
  await page.goto('/#contact');
  const ticket = page.locator('.ticket');
  await ticket.scrollIntoViewIfNeeded();
  await expect(page.getByLabel('Your name')).toBeVisible();
  // Visible to Playwright includes opacity 0: make sure the fields have actually locked in.
  await expect(ticket).not.toHaveAttribute('data-state', 'armed');
  await expect(ticket.locator('.ticket-field').first()).toHaveCSS('opacity', '1');
  return ticket;
};

const fill = async (page: Page) => {
  await page.getByLabel('Your name').fill('Aina');
  await page.getByLabel('Email for the reply').fill('aina@example.com');
  await page.getByLabel('The job').fill('A small React job for our club site.');
};

test('a sent ticket is stamped and filed, and the visitor is thanked', async ({ page }) => {
  let posted: unknown;
  await page.route(FORMSPREE, async (route) => {
    posted = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  const ticket = await openTicket(page);
  await fill(page);
  await page.getByRole('button', { name: 'Send the ticket' }).click();
  await expect(page.getByRole('status')).toContainText('Thanks, Aina. The ticket is filed');
  await expect(ticket.locator('.ticket-stamp')).toBeVisible();
  expect(posted).toEqual({ name: 'Aina', email: 'aina@example.com', message: 'A small React job for our club site.', _gotcha: '' });
});

test('problems are marked on the ticket and nothing is sent', async ({ page }) => {
  let requests = 0;
  await page.route(FORMSPREE, (route) => {
    requests += 1;
    return route.fulfill({ status: 200, body: '{}' });
  });
  await openTicket(page);
  await page.getByLabel('Email for the reply').fill('nope');
  await page.getByRole('button', { name: 'Send the ticket' }).click();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await expect(page.getByLabel('Email for the reply')).toHaveAttribute('aria-invalid', 'true');
  expect(requests).toBe(0);
});

test('offline: the words are kept and the email is offered', async ({ page }) => {
  await answerFormspree(page, 'offline');
  await openTicket(page);
  await fill(page);
  await page.getByRole('button', { name: 'Send the ticket' }).click();
  await expect(page.getByRole('alert')).toContainText('Check your connection');
  await expect(page.getByLabel('The job')).toHaveValue('A small React job for our club site.');
});

test('reduced motion: the ticket is there at once, nothing to wait for', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#contact');
  await expect(page.locator('.ticket')).toHaveAttribute('data-state', 'static');
  await expect(page.locator('.ticket-field').first()).toHaveCSS('opacity', '1');
});

test('the contact section fits a 320px screen, filed stamp included, clear of the date', async ({ page }) => {
  await answerFormspree(page, 200);
  await page.setViewportSize({ width: 320, height: 640 });
  const ticket = await openTicket(page);
  await fill(page);
  await page.getByRole('button', { name: 'Send the ticket' }).click();
  const stamp = ticket.locator('.ticket-stamp');
  await expect(stamp).toBeVisible();
  const [s, d] = [(await stamp.boundingBox())!, (await ticket.locator('time').boundingBox())!];
  expect(s.y, 'stamp below the date line').toBeGreaterThan(d.y + d.height);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe('résumé', () => {
  test('is reachable from contact and reads as a plain page', async ({ page }) => {
    await page.goto('/#contact');
    await page.getByRole('link', { name: 'Résumé' }).click();
    await expect(page).toHaveURL(/\/resume\/$/);
    await expect(page).toHaveTitle('Résumé · Ahmad Syahmi');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ahmad Syahmi');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Profile', 'Education', 'Experience', 'Projects', 'Achievements', 'Skills']);
  });

  test('prints without its buttons, and fits a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/resume/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
  });

  test('prints to a single A4 page', async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'PDF output is a desktop Chromium feature');
    await page.goto('/resume/');
    await page.evaluate(() => document.fonts.ready);
    const pdf = (await page.pdf({ format: 'A4' })).toString('latin1');
    expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
  });
});
