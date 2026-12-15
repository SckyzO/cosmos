import { test, expect } from '@playwright/test';

// A LogViewer line with `onLineClick` is clickable and its text stays selectable. The story tests
// can only simulate a drag (the selection is then set by the test library, whatever the markup),
// and Chromium refuses to start a selection inside a <button>: this is the real mouse, in a real
// browser. In CI it runs against the static build.
const ID = 'monitoring-log-viewer--click-to-open';

test('a drag across a line selects its text and opens nothing, a click opens it', async ({
  page,
}) => {
  await page.goto(`/iframe.html?viewMode=story&id=${ID}`);
  const line = page
    .locator('[data-index="2"]')
    .filter({ visible: true })
    .locator(':is(button, [role="button"]):not([aria-expanded])')
    .first();
  await expect(line).toBeVisible({ timeout: 20_000 });
  const message = line.locator('> span').last();
  const box = (await message.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 2, y, { steps: 8 });
  await page.mouse.up();
  const text = (await message.textContent())!;
  expect(await page.evaluate(() => document.getSelection()!.toString())).toBe(text);
  // Nothing opened: the drag was copying.
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // A plain click, once the selection is gone, does open the entry.
  await page.evaluate(() => document.getSelection()!.removeAllRanges());
  await message.click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
