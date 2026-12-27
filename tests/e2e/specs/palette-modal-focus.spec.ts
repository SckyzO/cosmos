import { test, expect } from '@playwright/test';

// On the CI this runs against the static Storybook, a production build of React, where the
// `initialFocus` of a Modal opened by a CommandPalette item was first seen ignored (#802).
test('a Modal opened by a palette item puts the focus on its initialFocus', async ({ page }) => {
  await page.goto(
    '/iframe.html?viewMode=story&id=overlays-command-palette--initial-focus-from-palette'
  );
  await page.getByRole('button', { name: 'Open palette' }).click();
  await page.getByRole('option', { name: 'Drain' }).click();
  const modal = page.getByRole('dialog', { name: 'Drain the node' });
  await expect(modal).toBeVisible();
  await expect(page.locator('[cmdk-dialog]')).toHaveCount(0);
  await expect(modal.getByRole('textbox', { name: 'Reason' })).toBeFocused();
});
