const { _electron: electron } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check() {
  const app = await electron.launch(process.env.APP_PATH
    ? { executablePath: process.env.APP_PATH }
    : { args: [path.resolve(__dirname, '..')] });
  try {
    const page = await app.firstWindow();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(6000);
    const cards = page.locator('.card');
    const click = i => cards.nth(i).click();
    const stats = async (pairs, moves, pct) =>
      assert.deepEqual(await page.locator('dd').allTextContents(), [pairs, String(moves), pct + '%']);
    const positions = () => page.evaluate(() => Array.from({ length: game.total },
      (_, i) => [game.deck.indexOf(i), game.deck.lastIndexOf(i)]));
    const capture = async name => {
      if (!process.env.CAPTURE_DIR) return;
      await page.mouse.move(4, 4);
      await page.waitForTimeout(230);
      await page.screenshot({ path: path.join(process.env.CAPTURE_DIR, name + '.png') });
    };
    await cards.first().waitFor();
    await stats('0 / 6', 0, 0);
    assert.equal(await cards.count(), 12);
    await capture('start');
    const writes = await page.evaluate(() => {
      const observer = new MutationObserver(() => {});
      observer.observe(document.getElementById('board'),
        { attributes: true, subtree: true, attributeFilter: ['aria-disabled'] });
      document.querySelector('.card').click();
      const count = observer.takeRecords().length;
      observer.disconnect();
      return count;
    });
    assert.equal(writes, 1);
    console.log('Записей aria-disabled при первом выборе:', writes);
    await cards.first().dispatchEvent('click');
    await stats('0 / 6', 0, 0);
    await page.keyboard.press('F2');
    const focused = () => page.evaluate(() => [...document.querySelectorAll('.card')].indexOf(document.activeElement));
    for (const expected of [1, 2, 3, 3]) {
      await page.keyboard.press('ArrowRight');
      assert.equal(await focused(), expected);
    }
    await page.keyboard.press('ArrowDown');
    assert.equal(await focused(), 7);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.open').count(), 1);
    await page.locator('#restart').click();
    const deck = await positions();
    await click(deck[0][0]);
    await click(deck[1][0]);
    await cards.nth(deck[2][0]).dispatchEvent('click');
    assert.equal(await page.locator('.open').count(), 2);
    await capture('miss');
    await page.locator('.open').first().waitFor({ state: 'detached' });
    await stats('0 / 6', 1, 0);
    for (const [i, [a, b]] of deck.entries()) {
      await click(a);
      if (i === 2) {
        await stats('2 / 6', 3, 67);
        await capture('play');
      }
      await click(b);
    }
    await stats('6 / 6', 7, 86);
    assert.equal(await page.locator('.found').count(), 12);
    await capture('win');
    console.log('Первая партия: 6 пар, 7 ходов, 86 %');
    await page.locator('#restart').click();
    const next = await positions();
    await click(next[0][0]);
    await click(next[1][0]);
    await page.locator('[data-pairs="8"]').click();
    assert.equal(await cards.count(), 16);
    await stats('0 / 8', 0, 0);
    await cards.first().dispatchEvent('click');
    await page.waitForTimeout(950);
    assert.equal(await page.locator('.open').count(), 1);
    await page.keyboard.press('F2');
    await stats('0 / 8', 0, 0);
    for (const [a, b] of await positions()) {
      await click(a);
      await click(b);
    }
    await stats('8 / 8', 8, 100);
    assert.equal(await page.locator('.found').count(), 16);
    await capture('perfect');
    assert.deepEqual(errors, []);
    console.log('Вторая партия: 8 пар, 8 ходов, 100 %. Проверки пройдены.');
  } finally {
    await app.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
