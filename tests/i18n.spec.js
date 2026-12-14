const { test, expect } = require('@playwright/test');

test('language switch translates UI, light panel and persists the choice', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/index.html?lang=en');
  await expect(page).toHaveTitle(/SKY Wardrobe/);
  await expect(page.locator('.wiki-panel-title')).toHaveText('Outfit');
  await expect(page.locator('#langSelect')).toHaveValue('en');
  await expect.poll(() => page.locator('.wiki-icon-btn').count()).toBeGreaterThan(0);

  const firstCategory = page.locator('.wiki-cat-btn').first();
  await expect(firstCategory).toHaveAttribute('title', 'Body');

  await page.selectOption('#langSelect', 'de');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page).toHaveTitle(/SKY Garderobe/);
  await expect(page.locator('.wiki-search-input')).toHaveAttribute('placeholder', 'Teile suchen…');
  await expect(page.locator('#envLabel')).toHaveText('Tag');
  await expect(firstCategory).toHaveAttribute('title', 'Körper');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sky-wardrobe-language'))).toBe('de');
  await expect.poll(() => page.evaluate(() => new URL(location.href).searchParams.get('lang'))).toBe('de');

  await page.click('#btnLight');
  await expect(page.locator('#lightPanel')).toBeVisible();
  await expect(page.locator('#lightPanel .wiki-light-head')).toContainText('Licht');
  await expect(page.locator('#lightPanel label').first()).toHaveText('Umgebungsintensität');
  await page.click('#btnLightClose');

  await page.selectOption('#langSelect', 'zh-CN');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('.wiki-panel-title')).toHaveText('服装');
  await expect(page.locator('.wiki-search-input')).toHaveAttribute('placeholder', '搜索物品…');
  await expect(firstCategory).toHaveAttribute('title', '身体');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sky-wardrobe-language'))).toBe('zh-CN');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('#langSelect')).toHaveValue('zh-CN');
  await expect(page.locator('.wiki-panel-title')).toHaveText('服装');
  await expect(page.locator('#envLabel')).toHaveText('白天');

  expect(pageErrors).toEqual([]);
});
