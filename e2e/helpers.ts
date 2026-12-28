import { expect, type Page, type Locator } from '@playwright/test';

export async function openBookingForm(page: Page): Promise<Locator> {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForLoadState('domcontentloaded');

  const dialog = page.getByRole('dialog');
  if (await dialog.isVisible().catch(() => false)) return dialog;

  const openCandidates = [
    'button[aria-label="Reservar pelo menu"]',
    '#home button[aria-label*="Reserve"]',
    '#home button[aria-label*="Reservar"]',
    'button:has-text("Reserve Agora")',
    'button:has-text("Reservar Agora")',
  ];

  const deadlineMs = 15000;
  const startedAt = Date.now();

  while (Date.now() - startedAt < deadlineMs) {
    const openedByHook = await page.evaluate(() => {
      type E2EWindow = Window & { __openBookingFormForE2E?: () => void };
      const e2eWindow = window as E2EWindow;
      if (typeof e2eWindow.__openBookingFormForE2E === 'function') {
        e2eWindow.__openBookingFormForE2E();
        return true;
      }
      return false;
    });

    if (openedByHook && (await dialog.isVisible().catch(() => false))) {
      await expect(dialog.getByText(/faça sua reserva/i)).toBeVisible({ timeout: 5000 });
      return dialog;
    }

    for (const selector of openCandidates) {
      const candidate = page.locator(selector).first();
      if ((await candidate.count()) === 0) continue;
      if (!(await candidate.isVisible().catch(() => false))) continue;

      try {
        await candidate.scrollIntoViewIfNeeded();
        await candidate.click({ timeout: 1500 });
      } catch {
        try {
          await candidate.click({ force: true, timeout: 1500 });
        } catch {
          // Try next candidate
        }
      }

      // Espera abrir antes de tentar outro botão: um segundo clique tiraria o foco do formulário
      const opened = await dialog.waitFor({ state: 'visible', timeout: 1500 }).then(() => true, () => false);
      if (opened) {
        await expect(dialog.getByText(/faça sua reserva/i)).toBeVisible({ timeout: 5000 });
        return dialog;
      }
    }

    await page.waitForTimeout(300);
  }

  const availableButtons = await page
    .locator('button')
    .evaluateAll((nodes) => nodes.map((node) => (node.textContent || '').trim()).filter(Boolean).slice(0, 12));

  throw new Error(
    `Could not open booking form dialog from known trigger buttons. Buttons seen: ${availableButtons.join(' | ')}`
  );
}

// Espera a foto do topo e as animações de entrada; antes disso o axe mede o contraste contra um fundo provisório
export async function waitForHomeReady(page: Page) {
  await page.waitForLoadState('load');
  await page.waitForFunction(() => {
    const img = document.querySelector<HTMLImageElement>('#home img');
    return !!img && img.complete && img.naturalWidth > 0;
  });
  // O mouse sobre o topo pausa o carrossel; depois espera terminar uma troca que já tenha começado
  await page.locator('#home').hover({ force: true });
  await page.waitForTimeout(3000);
}
