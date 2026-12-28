import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openBookingForm, waitForHomeReady } from './helpers';

// Rola aos poucos: os botões reagem ao evento de rolagem, que só é escutado após a página hidratar
async function scrollPastHero(page: Page) {
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect(page.getByRole('button', { name: 'Voltar ao topo da página' })).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15000 });
}

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load homepage successfully', async ({ page }) => {
    // Check if the page title is correct
    await expect(page).toHaveTitle(/Radio Hotel/);

    // Check if main navigation is visible
    await expect(page.locator('nav')).toBeVisible();

    // Check if hero section is visible
    await expect(page.locator('section').first()).toBeVisible();
  });

  test('should have working navigation', async ({ page }) => {
    const nav = page.locator('nav');
    const menuButton = nav.getByRole('button', { name: /abrir menu/i });
    if (await menuButton.isVisible()) {
      // Repete o toque até o menu responder (a página pode ainda estar carregando)
      await expect(async () => {
        if (await menuButton.isVisible()) await menuButton.click();
        await expect(page.locator('#mobile-menu')).toBeVisible({ timeout: 1000 });
      }).toPass({ timeout: 15000 });
    }

    for (const item of ['Início', 'Acomodações', 'Restaurante', 'Contato']) {
      await expect(nav.getByRole('link', { name: item }).filter({ visible: true }).first()).toBeVisible();
    }
  });

  test('should display booking form', async ({ page }) => {
    const dialog = await openBookingForm(page);

    await expect(dialog.locator('#check-in-input')).toBeVisible();
    await expect(dialog.locator('#check-out-input')).toBeVisible();
    await expect(dialog.getByRole('combobox').first()).toBeVisible();
  });

  // Os botões flutuantes só aparecem depois da área do topo (600px) e entram deslizando e girando,
  // por isso o clique é enviado direto ao botão, sem depender da posição na tela
  test('should show WhatsApp button', async ({ page }) => {
    await scrollPastHero(page);
    await expect(page.getByRole('button', { name: 'Entrar em contato via WhatsApp' })).toBeVisible();
  });

  test('should show events modal when scrolling', async ({ page }) => {
    await scrollPastHero(page);
    await page.getByRole('button', { name: 'Abrir modal de eventos' }).dispatchEvent('click');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.locator('.events-modal-carousel img').count()).toBeGreaterThan(0);
  });

  test('should show back to top button when scrolling', async ({ page }) => {
    await scrollPastHero(page);
    await page.getByRole('button', { name: 'Voltar ao topo da página' }).dispatchEvent('click');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(100);
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Check if mobile navigation works
    const mobileMenuButton = page.locator('[data-testid="mobile-menu-button"]');
    if (await mobileMenuButton.isVisible()) {
      await mobileMenuButton.click();

      // Check if mobile menu opens
      const mobileMenu = page.locator('[data-testid="mobile-menu"]');
      await expect(mobileMenu).toBeVisible();
    }
  });

  test('should pass accessibility tests', async ({ page }) => {
    // Run accessibility scan
    await waitForHomeReady(page);
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper meta tags for SEO', async ({ page }) => {
    // Check meta description
    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute('content', /Radio Hotel/);

    // Check Open Graph tags
    const ogTitle = page.locator('meta[property="og:title"]');
    await expect(ogTitle).toHaveAttribute('content', /Radio Hotel/);

    // Check structured data
    const structuredData = page.locator('script[type="application/ld+json"]');
    await expect(structuredData.first()).toBeAttached();
  });

  test('should tell search engines the official address', async ({ page }) => {
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', /^https:\/\/www\.radiohotel\.com\.br\/?$/);

    await page.goto('/contato');
    await expect(canonical).toHaveAttribute('href', 'https://www.radiohotel.com.br/contato');
  });
});