import { test, expect, type Locator, type Page } from '@playwright/test';

// Forced colors (a Windows contrast theme) in a real browser. The browser repaints backgrounds and
// borders in the system colors at paint time, so a mark whose color is the data turns into the
// card around it, unless it opts out with `forced-color-adjust: none`. `getComputedStyle` still
// reports the author's colors, so this spec reads the pixels of a screenshot. The story tests
// cannot emulate a media feature; this spec can. In CI it runs against the static build.
const EVERY_STATUS = 'monitoring-node-grid--every-status';
const FILLS = 'monitoring-node-grid--fills';
const DOTS_IN_A_TOOLTIP = 'status-health-dot--in-a-tooltip';
const TOOLTIP_OF_A_GRID = 'monitoring-state-mark--in-the-tooltip-of-a-grid';
const HEALTH_DOT = 'status-health-dot--labelled';
const MATRIX_DOTS = 'monitoring-health-matrix--every-status';
const MATRIX_SQUARES = 'monitoring-health-matrix--every-status-squares';
const AVATAR_STATUSES = 'atoms-avatar--statuses';
const COLOR_SWATCHES = 'forms-color-input--default';
const THUMBNAILS = 'media-carousel--with-thumbnails';

const open = async (page: Page, id: string) => {
  await page.goto(`/iframe.html?viewMode=story&id=${id}`);
  // A child, not text: a HealthDot with a name has no text of its own.
  await expect(page.locator('#storybook-root > *').first()).toBeAttached({ timeout: 20_000 });
};

type Rgb = [number, number, number];

// The pixels at `points` of a screenshot, decoded in the page so the spec needs no image library.
const pixels = (page: Page, png: Buffer, points: readonly (readonly [number, number])[]) =>
  page.evaluate(
    async ({ data, points }) => {
      const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      return points.map(([x, y]) => Array.from(context.getImageData(x, y, 1, 1).data.slice(0, 3)));
    },
    { data: png.toString('base64'), points }
  ) as Promise<Rgb[]>;

const distance = (a: Rgb, b: Rgb) =>
  a.reduce((sum, value, index) => sum + Math.abs(value - b[index]!), 0);

// A node and 2px of the card around it: half of the 4px gap to the next node, so the corner of
// the shot is the card. Returns the color of the card and the color at each point of the node,
// given from the node's own top left corner.
const sample = async (
  page: Page,
  node: Locator,
  points: readonly (readonly [number, number])[]
): Promise<{ card: Rgb; at: Rgb[] }> => {
  const box = (await node.boundingBox())!;
  const pad = 2;
  const png = await page.screenshot({
    clip: {
      x: box.x - pad,
      y: box.y - pad,
      width: box.width + 2 * pad,
      height: box.height + 2 * pad,
    },
  });
  const [card, ...at] = await pixels(page, png, [
    [0, 0],
    ...points.map(([x, y]) => [x + pad, y + pad] as const),
  ]);
  return { card: card!, at };
};

// Points of a 16px node box: its centre; a point on a stripe of the hatch, 3px of color every
// 5px along 135° from the top left corner; a point on the 2px border of a hollow square.
const CENTRE = [8, 8] as const;
const ON_STRIPE = [8, 7] as const;
const ON_BORDER = [1, 8] as const;

const nodeOf = (page: Page, status: string) =>
  page.locator(`[data-node][aria-label$=", ${status}"]`).first();

for (const forcedColors of ['none', 'active'] as const) {
  test(`a NodeGrid mark keeps its color, forced colors ${forcedColors}`, async ({ page }) => {
    await page.emulateMedia({ forcedColors });
    await open(page, EVERY_STATUS);
    expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(
      forcedColors === 'active'
    );
    for (const status of ['Critical', 'Warning', 'Unknown', 'Info', 'OK']) {
      const { card, at } = await sample(page, nodeOf(page, status), [CENTRE]);
      expect(distance(at[0]!, card), `the ${status} mark differs from the card`).toBeGreaterThan(
        48
      );
    }
  });
}

for (const forcedColors of ['none', 'active'] as const) {
  test(`a HealthDot keeps its color, forced colors ${forcedColors}`, async ({ page }) => {
    await page.emulateMedia({ forcedColors });
    await open(page, HEALTH_DOT);
    // The dot of 10px, the second child of the named root after an optional ping.
    const dot = page.getByRole('img', { name: 'Database: critical' }).locator('span').last();
    const { card, at } = await sample(page, dot, [[5, 5]]);
    expect(distance(at[0]!, card), 'the dot differs from the page').toBeGreaterThan(48);
  });

  test(`a HealthMatrix mark keeps its color, forced colors ${forcedColors}`, async ({ page }) => {
    await page.emulateMedia({ forcedColors });
    // A point of each mark: the centre of a 12px dot, the border of the unknown ring, and a
    // corner of a 14px square away from the sign drawn in it.
    for (const [story, points] of [
      [
        MATRIX_DOTS,
        { Critical: [6, 6], Warning: [7, 7], Unknown: [1, 6], Info: [6, 7], OK: [6, 6] },
      ],
      [
        MATRIX_SQUARES,
        { Critical: [3, 3], Warning: [3, 3], Unknown: [3, 3], Info: [3, 3], OK: [3, 3] },
      ],
    ] as const) {
      await open(page, story);
      for (const [status, point] of Object.entries(points)) {
        // The columns are named by the status codes: "API on warn: Warning".
        const column = { Critical: 'crit', Warning: 'warn' }[status] ?? status.toLowerCase();
        const cell = page.getByRole('button', { name: `API on ${column}: ${status}` });
        const { card, at } = await sample(page, cell.locator('span').first(), [point]);
        expect(distance(at[0]!, card), `${story}: the ${status} mark differs`).toBeGreaterThan(48);
      }
    }
  });
}

for (const forcedColors of ['none', 'active'] as const) {
  test(`a NodeGrid state keeps its fill, and a marker its dot, forced colors ${forcedColors}`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors });
    await open(page, FILLS);
    const named = (name: string) => page.getByRole('img', { name, exact: true });
    for (const intent of ['success', 'warning', 'danger', 'info', 'neutral', 'teal', 'violet']) {
      const state = intent[0]!.toUpperCase() + intent.slice(1);
      for (const [fill, point] of [
        ['solid', CENTRE],
        ['hatched', ON_STRIPE],
        ['hollow', ON_BORDER],
      ] as const) {
        const { card, at } = await sample(
          page,
          named(`${intent}-square, ${state} ${fill} square`),
          [point]
        );
        expect(
          distance(at[0]!, card),
          `the ${state} ${fill} mark differs from the card`
        ).toBeGreaterThan(48);
      }
    }
    // The story's one marker, a `danger` dot, on a hollow square, so the card is around it: its
    // opt-out does not depend on the mark under it.
    const marked = named('neutral-square, Neutral hollow square, Flagged');
    const { card, at } = await sample(page, marked, [CENTRE]);
    expect(distance(at[0]!, card), 'the marker dot differs from the card').toBeGreaterThan(48);
  });
}

for (const forcedColors of ['none', 'active'] as const) {
  test(`an Avatar's status dot keeps its color, forced colors ${forcedColors}`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors });
    await open(page, AVATAR_STATUSES);
    for (const status of ['online', 'away', 'busy', 'offline']) {
      // The dot of the largest avatar of the row, at the bottom end corner of the picture.
      const dot = page.locator(`[data-status="${status}"]`).last();
      const box = (await dot.boundingBox())!;
      const centre = [Math.floor(box.width / 2), Math.floor(box.height / 2)] as const;
      const { card, at } = await sample(page, dot, [centre]);
      expect(
        distance(at[0]!, card),
        `the ${status} dot differs from what is around it`
      ).toBeGreaterThan(48);
    }
  });
}

for (const forcedColors of ['none', 'active'] as const) {
  // The marks of a dark tooltip take a lighter step, for its gray-700. In forced colors the system
  // paints the tooltip, in white under some themes: the marks keep the colors they have on a card.
  test(`the marks in a dark tooltip, forced colors ${forcedColors}`, async ({ page }) => {
    await page.emulateMedia({ forcedColors });
    await open(page, `${TOOLTIP_OF_A_GRID}&globals=theme:dark`);
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeVisible();
    for (const intent of ['danger', 'info', 'violet', 'pink']) {
      const colorOf = (mark: Locator) =>
        mark.evaluate((element) => getComputedStyle(element).backgroundColor);
      const onCard = await colorOf(
        page.locator(`[data-node][aria-label="node-${intent}, ${intent}"] > span`).first()
      );
      const inTooltip = await colorOf(
        tooltip.locator(`[data-intent="${intent}"] > [aria-hidden="true"] > span`).first()
      );
      if (forcedColors === 'active') expect(inTooltip, intent).toBe(onCard);
      else expect(inTooltip, intent).not.toBe(onCard);
    }
  });

  test(`a HealthDot in a dark tooltip, forced colors ${forcedColors}`, async ({ page }) => {
    await page.emulateMedia({ forcedColors });
    await open(page, `${DOTS_IN_A_TOOLTIP}&globals=theme:dark`);
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeVisible();
    for (const status of ['CRIT', 'INFO']) {
      const colorIn = (box: Locator) =>
        box
          .locator(`[data-status="${status}"] .rounded-full`)
          .evaluate((element) => getComputedStyle(element).backgroundColor);
      const onCard = await colorIn(page.getByTestId('card'));
      const inTooltip = await colorIn(tooltip);
      if (forcedColors === 'active') expect(inTooltip, status).toBe(onCard);
      else expect(inTooltip, status).not.toBe(onCard);
    }
  });
}

// The outline an element draws now: the keyboard focus ring, and nothing at rest.
const outline = (element: Locator) =>
  element.evaluate((node) => {
    const { outlineStyle, outlineWidth } = getComputedStyle(node);
    return `${outlineWidth} ${outlineStyle}`;
  });
const FOCUS_RING = '2px solid';

// A white page and a black one: a forced theme can be either, and an ink made for one of them is
// lost on the other.
for (const colorScheme of ['light', 'dark'] as const) {
  test(`the swatches of a ColorInput show their color, forced colors on a ${colorScheme} page`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await open(page, COLOR_SWATCHES);
    const swatch = (name: string) => page.getByRole('radio', { name });
    // Off the middle, where the picked one has its check.
    const filled = [16, 5] as const;
    const colorOf = async (name: string) => {
      const { card, at } = await sample(page, swatch(name), [filled]);
      expect(distance(at[0]!, card), `${name} differs from the page`).toBeGreaterThan(48);
      return at[0]!;
    };
    const [red, blue, teal] = [await colorOf('Red'), await colorOf('Blue'), await colorOf('Teal')];
    expect(distance(red, blue), 'two swatches differ').toBeGreaterThan(48);
    expect(distance(red, teal), 'two swatches differ').toBeGreaterThan(48);

    // The square in the field shows the color picked, teal too.
    const field = page.getByRole('textbox', { name: 'Event colour' });
    const preview = await sample(page, field.locator('xpath=preceding-sibling::span'), [[10, 10]]);
    expect(distance(preview.at[0]!, teal), 'the square is the color picked').toBeLessThan(8);
  });

  test(`the picked swatch of a ColorInput, forced colors on a ${colorScheme} page`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await open(page, COLOR_SWATCHES);
    const picked = page.getByRole('radio', { checked: true });
    // Its check marks it, in an ink chosen for the swatch: the low point of the sign, then the
    // swatch beside it.
    const { at } = await sample(page, picked, [
      [14, 19],
      [16, 5],
    ]);
    expect(distance(at[0]!, at[1]!), 'the check reads on the swatch').toBeGreaterThan(150);
    // The ring is the focus one only, so focus can be told from the picked state.
    await expect(page.locator(':focus')).toHaveCount(0);
    expect(await outline(picked)).not.toContain('solid');
    await page.keyboard.press('Tab');
    await expect(picked).toBeFocused();
    expect(await outline(picked)).toBe(FOCUS_RING);
  });
}

// The ring of the current thumbnail is a box-shadow, which forced colors do not paint: a border in
// the system's highlight marks it there.
test('the current thumbnail of a Carousel keeps a mark, forced colors active', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page, THUMBNAILS);
  const thumbs = page.getByRole('group', { name: 'Slide thumbnails' }).getByRole('button');
  const current = thumbs.nth(0);
  await expect(current).toHaveAttribute('aria-current', 'true');
  const border = (thumb: Locator) =>
    thumb.evaluate((node) => {
      const { borderTopWidth, borderTopStyle } = getComputedStyle(node);
      return `${borderTopWidth} ${borderTopStyle}`;
    });
  expect(await border(current)).toBe('4px solid');
  expect(await border(thumbs.nth(1))).toBe('0px solid');
  const { card, at } = await sample(page, current, [[2, 28]]);
  expect(distance(at[0]!, card), 'the mark differs from the page').toBeGreaterThan(48);
  // Focus adds its own ring, 2px off: the two can be told apart.
  expect(await outline(current)).not.toContain('solid');
  await page.keyboard.press('Tab');
  while (!(await current.evaluate((node) => node === document.activeElement))) {
    await page.keyboard.press('Tab');
  }
  expect(await outline(current)).toBe(FOCUS_RING);
  expect(await border(current)).toBe('4px solid');
});
