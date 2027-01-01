import { test, expect, type Page } from '@playwright/test';

// The overlays of `react` give the focus back while React commits, when it reports no `onFocus`:
// the charts that draw their own ring have to hear it from the DOM. Real keys and a real mouse,
// since what is drawn follows the browser's `:focus-visible`.

// `mark` takes the focus, `ring` matches once its ring is drawn and `card` is its tooltip.
const RECHARTS_CARD = '.recharts-tooltip-wrapper [role="status"]';
const CHARTS = [
  {
    story: 'sunburst',
    mark: '[data-arc]',
    ring: '[data-sunburst-ring]',
    card: '[data-sunburst-tooltip]',
  },
  { story: 'bar', mark: '[data-bar]', ring: '[data-bar][stroke-width="2.5"]', card: RECHARTS_CARD },
  {
    story: 'line',
    mark: '[data-point]',
    ring: '[data-point][stroke-width="2.5"]',
    card: RECHARTS_CARD,
  },
  { story: 'treemap', mark: '[data-tile]', ring: '[data-tile] > rect + rect', card: RECHARTS_CARD },
  {
    story: 'heatmap',
    mark: '[data-heat-cell]',
    ring: '[data-heat-cell][style*="solid"]',
    card: '[data-heat-tooltip]',
  },
  {
    story: 'calendar',
    mark: '[data-heat-cell]',
    ring: '[data-heat-cell][style*="solid"]',
    card: '[data-heat-tooltip]',
  },
  {
    story: 'funnel',
    mark: '[data-funnel-stage]',
    ring: '[data-funnel-bar][style*="solid"]',
    card: '[data-funnel-tooltip]',
  },
  {
    story: 'map',
    mark: '[data-world-map] [role="application"]',
    ring: '[data-world-active]',
    card: '[data-world-tooltip]',
  },
] as const;

type Chart = (typeof CHARTS)[number];

const open = async (page: Page, { story, mark }: Chart) => {
  await page.goto(`/iframe.html?viewMode=story&id=charts-focus-return--${story}`);
  await expect(page.locator(mark).first()).toBeVisible();
  // A chart is drawn again when its font comes in. Under an open overlay, that would take away the
  // mark the focus goes back to.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
};

const focusByKeyboard = async (page: Page, { mark, ring }: Chart) => {
  await page.getByRole('button', { name: 'Before the chart' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.locator(mark).first()).toBeFocused();
  await expect(page.locator(ring)).toHaveCount(1);
};

// A point takes no pointer of its own: the click on its column, over its center, does.
const clickPoint = async (page: Page) => {
  const [at, onThePlot] = await page
    .locator('[data-point]')
    .first()
    .evaluate((element) => {
      const box = element.getBoundingClientRect();
      const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      const top = document.elementFromPoint(center.x, center.y);
      return [center, top?.hasAttribute('data-columns') ?? false] as const;
    });
  expect(onThePlot).toBe(true);
  await page.mouse.click(at.x, at.y);
};

// A click on a point the mark covers: the middle of the box of an arc can lie outside it. The map is
// focused as a whole, and picked on a country.
const clickMark = async (page: Page, { story, mark }: Chart) => {
  if (story === 'line') return clickPoint(page);
  const target = page.locator(story === 'map' ? '[data-code]' : mark).first();
  const point = await target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    for (const x of [0.5, 0.25, 0.75, 0.1, 0.9]) {
      for (const y of [0.5, 0.25, 0.75, 0.1, 0.9]) {
        const at = { x: box.x + box.width * x, y: box.y + box.height * y };
        if (element.contains(document.elementFromPoint(at.x, at.y))) return at;
      }
    }
  });
  await page.mouse.click(point!.x, point!.y);
};

const dialog = (page: Page) => page.getByRole('dialog');

const openAndEscape = async (page: Page, key: 'd' | 'm' | 'p') => {
  await page.keyboard.press(key);
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
};

for (const chart of CHARTS) {
  test(`${chart.story}: the ring is back once a Drawer gives the focus back`, async ({ page }) => {
    await open(page, chart);
    await focusByKeyboard(page, chart);
    await openAndEscape(page, 'd');
    await expect(page.locator(chart.mark).first()).toBeFocused();
    await expect(page.locator(chart.ring)).toHaveCount(1);
    // Recharts keeps the card of a treemap tile dismissed after Escape, overlay or not.
    if (chart.story !== 'treemap') await expect(page.locator(chart.card)).toBeVisible();
  });

  test(`${chart.story}: the card is back once a Drawer is closed by its button`, async ({
    page,
  }) => {
    await open(page, chart);
    await focusByKeyboard(page, chart);
    await page.keyboard.press('d');
    await dialog(page).getByRole('button', { name: /close/i }).focus();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeHidden();
    await expect(page.locator(chart.ring)).toHaveCount(1);
    await expect(page.locator(chart.card)).toBeVisible();
  });

  test(`${chart.story}: no ring for the mouse, opening and closing`, async ({ page }) => {
    await open(page, chart);
    await clickMark(page, chart);
    await expect(dialog(page)).toBeVisible();
    await dialog(page).getByRole('button', { name: /close/i }).click();
    await expect(dialog(page)).toBeHidden();
    await page.mouse.move(700, 500);
    await expect(page.locator(chart.mark).first()).toBeFocused();
    await expect(page.locator(chart.ring)).toHaveCount(0);
  });

  test(`${chart.story}: after the mouse and Escape, the ring follows :focus-visible`, async ({
    page,
  }) => {
    await open(page, chart);
    await clickMark(page, chart);
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await page.mouse.move(700, 500);
    const mark = page.locator(chart.mark).first();
    await expect(mark).toBeFocused();
    const visible = await mark.evaluate((element) => element.matches(':focus-visible'));
    await expect(page.locator(chart.ring)).toHaveCount(visible ? 1 : 0);
  });
}

for (const chart of CHARTS.slice(0, 3)) {
  test(`${chart.story}: the ring is back after a Modal`, async ({ page }) => {
    await open(page, chart);
    await focusByKeyboard(page, chart);
    await openAndEscape(page, 'm');
    await expect(page.locator(chart.ring)).toHaveCount(1);
  });

  test(`${chart.story}: the ring is back after the CommandPalette`, async ({ page }) => {
    await open(page, chart);
    await focusByKeyboard(page, chart);
    await openAndEscape(page, 'p');
    await expect(page.locator(chart.ring)).toHaveCount(1);
  });
}

test('a bar drawn again after the focus came back keeps it', async ({ page }) => {
  const bar = CHARTS[1];
  await open(page, bar);
  await focusByKeyboard(page, bar);
  await openAndEscape(page, 'd');
  const height = () => page.locator(bar.mark).nth(1).getAttribute('d');
  const before = await height();
  await page.keyboard.press('r');
  await expect.poll(height).not.toBe(before);
  await expect(page.locator(bar.mark).first()).toBeFocused();
  await expect(page.locator(bar.ring)).toHaveCount(1);
});

for (const chart of CHARTS) {
  test(`${chart.story}: removed under a Drawer, it does nothing on close`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await open(page, chart);
    await focusByKeyboard(page, chart);
    await page.keyboard.press('d');
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('u');
    await expect(page.locator(chart.mark)).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    expect(errors).toEqual([]);
  });
}
