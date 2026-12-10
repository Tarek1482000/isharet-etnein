import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';

const base = new URL(process.env.LIVE_URL ?? 'https://tarek1482000.github.io/isharet-etnein/');
if (!base.pathname.endsWith('/')) base.pathname += '/';
const revision = process.env.EXPECTED_SHA;

async function waitForRevision(expected) {
  for (let attempt = 0; attempt < 18; attempt++) {
    try {
      const marker = new URL('release.txt', base);
      marker.searchParams.set('revision', expected);
      const response = await fetch(marker, {cache: 'no-store', signal: AbortSignal.timeout(5000)});
      if (response.ok && (await response.text()).trim() === expected) return;
    } catch (error) {
      console.warn('Release marker unavailable:', error.message);
    }
    if (attempt < 17) await delay(5000);
  }
  assert.fail('The expected revision did not reach GitHub Pages: ' + expected);
}

if (revision) await waitForRevision(revision);

const worker = new URL('https://isharet-etnein.tarekahmed0128.workers.dev/account');
const account = await fetch(worker, {headers: {Origin: base.origin}, signal: AbortSignal.timeout(10000)});
assert.equal(account.status, 200, 'Public account endpoint should respond');
assert.equal(account.headers.get('access-control-allow-origin'), base.origin, 'Pages must be allowed to reach the Worker');
assert.equal((await account.json()).profile, null, 'Anonymous calls must not reveal a player profile');

const browser = await chromium.launch({channel: process.env.PLAYWRIGHT_CHANNEL || undefined});
try {
  const page = await browser.newPage({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
  const home = await page.goto(base.href, {waitUntil: 'domcontentloaded'});
  assert.equal(home?.status(), 200);
  await page.getByRole('heading', {name: 'لمّة لعب', exact: true}).waitFor();

  await page.getByRole('button', {name: 'دخول', exact: true}).tap();
  await page.getByRole('button', {name: 'اعمل حساب جديد', exact: true}).tap();
  const signup = page.getByRole('dialog', {name: 'إنشاء حساب جديد'});
  await signup.getByText(/اسم جديد مش مستخدم/).waitFor();
  await signup.getByText(/حروف إنجليزي، أرقام 0–9/).waitFor();
  await signup.getByText(/٥ لـ١٢٨ خانة.*مفيش شرط كابتل/).waitFor();
  const password = signup.getByLabel('كلمة السر', {exact: true});
  assert.equal(await password.getAttribute('minlength'), '5');
  assert.equal(await password.getAttribute('maxlength'), '128');
  const gender = signup.getByLabel('الوصف (مطلوب)', {exact: true});
  assert.equal(await gender.evaluate(field => field.required), true);
  await signup.getByRole('button', {name: 'إظهار كلمة السر'}).tap();
  assert.equal(await password.getAttribute('type'), 'text');
  await signup.getByRole('button', {name: 'إخفاء كلمة السر'}).tap();
  assert.equal(await password.getAttribute('type'), 'password');
  await signup.getByRole('button', {name: 'رجوع', exact: true}).tap();
  await signup.waitFor({state: 'hidden'});

  await page.getByRole('link', {name: /اعمل أوضة جديدة/}).tap();
  const wordCard = page.locator('[data-home-mode="word"]');
  await wordCard.tap();
  await wordCard.getByText('بتتلعب إزاي؟', {exact: true}).waitFor();

  const join = page.getByRole('link', {name: /ادخل بكود الدعوة/});
  await join.tap();
  await page.getByRole('textbox', {name: 'كود الدعوة'}).waitFor();
  await page.goBack({waitUntil: 'domcontentloaded'});

  await page.getByRole('link', {name: /نفس الجهاز/}).tap();
  await page.getByRole('heading', {name: 'X O مع صاحبك'}).waitFor();
  await page.locator('#game-help').getByText('بتتلعب إزاي؟', {exact: true}).waitFor();
  for (const cell of [1, 4, 2, 5, 3]) {
    await page.getByRole('button', {name: 'خانة ' + cell + '، فاضية', exact: true}).tap();
  }
  await page.getByText('الفائز: اللاعب الأول', {exact: true}).waitFor();
  await page.getByRole('button', {name: 'إعادة اللعب', exact: true}).tap();
  await page.getByRole('button', {name: 'خانة 1، فاضية', exact: true}).waitFor();
  await page.goto(new URL('arcade/?game=stars', base).href, {waitUntil:'domcontentloaded'});
  await page.getByRole('heading', {name:'خطف النجوم', exact:true}).waitFor();
  const count = page.locator('#table-count');
  assert.equal(await count.getAttribute('aria-label'), 'عدد اللاعبين');
  await count.selectOption('4');
  for(let i=0;i<7;i++)await page.getByRole('button', {name:'زوّد 3', exact:true}).tap();
  await page.getByText('الفائز: لاعب 3', {exact:true}).waitFor();
  console.log('Live checks passed: Pages, Worker CORS, signup guidance, invite form, mobile-size local match, win, replay.');
} finally {
  await browser.close();
}
