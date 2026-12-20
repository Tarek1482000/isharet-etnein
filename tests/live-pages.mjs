import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join as joinPath} from 'node:path';
import {pathToFileURL} from 'node:url';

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

const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--allow-loopback-in-peer-connection']
});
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
  await signup.locator('#account-form').getByLabel('اسم المستخدم',{exact:true}).fill('qa-draft');
  await password.fill('draft-password');
  const signupEmail=signup.getByLabel('الإيميل (مطلوب)',{exact:true});
  assert.equal(await signupEmail.evaluate(field=>field.required),true);
  await signupEmail.fill('signup-draft@example.com');
  await gender.selectOption('unsure');
  await page.route(worker.href,async route=>{
    if(route.request().method()!=='POST')return route.continue();
    await route.fulfill({
      status:502,contentType:'text/html',body:'<h1>Internal proxy failure</h1>',
      headers:{'access-control-allow-origin':base.origin}
    });
  });
  await signup.getByRole('button',{name:'اعمل الحساب',exact:true}).tap();
  await signup.getByText('في مشكلة مؤقتة في السيرفر. استنى شوية وحاول تاني.').waitFor();
  assert.equal(await signup.locator('#account-form').getByLabel('اسم المستخدم',{exact:true}).inputValue(),'qa-draft');
  assert.equal(await password.inputValue(),'draft-password');
  assert.equal(await signupEmail.inputValue(),'signup-draft@example.com');
  await page.unroute(worker.href);
  await signup.getByRole('heading',{level:2,name:'إنشاء حساب جديد',exact:true}).tap();
  assert.equal(await signup.isVisible(),true);
  const sheet=await signup.locator('.sheet-inner').boundingBox();
  assert.ok(sheet.y>12,'Visible area above sheet is tappable');
  await page.mouse.move(sheet.x+sheet.width/2,sheet.y+18);
  await page.mouse.down();
  await page.mouse.move(12,12,{steps:5});
  await page.mouse.up();
  assert.equal(await signup.isVisible(),true,'Dragging from inside does not dismiss the sheet');
  await page.touchscreen.tap(12,12);
  await signup.waitFor({state:'hidden'});
  await page.waitForFunction(()=>!history.state?.sheet && document.activeElement?.id==='account-button');

  const help=page.getByRole('dialog',{name:'طريقة اللعب'});
  await page.locator('#helpButton').tap();
  await help.waitFor();
  await page.keyboard.press('Escape');
  await help.waitFor({state:'hidden'});
  await page.waitForFunction(()=>!history.state?.sheet && document.activeElement?.id==='helpButton');
  await page.locator('#helpButton').tap();
  await help.waitFor();
  await page.getByRole('dialog',{name:'طريقة اللعب'}).getByRole('heading').tap();
  assert.equal(await help.isVisible(),true);
  await page.touchscreen.tap(12,12);
  await help.waitFor({state:'hidden'});
  await page.waitForFunction(()=>!history.state?.sheet && document.activeElement?.id==='helpButton');
  await page.locator('#helpButton').tap();
  await help.waitFor();
  await page.evaluate(()=>history.back());
  await help.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>location.href),base.href);
  await page.locator('#helpButton').tap();
  await help.getByRole('button',{name:'رجوع',exact:true}).tap();
  await help.waitFor({state:'hidden'});
  await page.waitForFunction(()=>!history.state?.sheet);

  await page.evaluate(()=>window.dispatchEvent(new ErrorEvent('error',{message:'synthetic internal error'})));
  const recovery=page.locator('.runtime-feedback');
  await recovery.locator('[role=alert]',{hasText:/حصلت مشكلة في الشاشة/}).waitFor();
  await recovery.getByRole('button',{name:'إخفاء',exact:true}).tap();
  await recovery.waitFor({state:'hidden'});
  await page.context().setOffline(true);
  await page.locator('#connection-status',{hasText:/النت فصل/}).waitFor();
  await page.locator('#helpButton').tap();
  await help.getByText(/النت فصل/).waitFor();
  await help.getByRole('button',{name:'رجوع',exact:true}).tap();
  await page.context().setOffline(false);
  await page.waitForFunction(()=>!history.state?.sheet && !document.querySelector('#connection-status').textContent);


  await page.getByRole('link', {name: /اعمل أوضة جديدة/}).tap();
  await page.locator('[data-home-starter="challenge"]').press('Enter');
  assert.equal(await page.locator('#start [data-start-mode]').textContent(),'تحدّي بين اتنين');
  const newGame=page.locator('[data-home-mode="challenge"] .home-mode-new');
  await newGame.waitFor();
  assert.equal(await newGame.textContent(),'جديد');
  const newFilter=page.getByRole('button',{name:'الجديد',exact:true});
  await newFilter.press('Enter');
  assert.equal(await newFilter.getAttribute('aria-pressed'),'true');
  assert.deepEqual(await page.locator('[data-home-mode]:visible').evaluateAll(cards=>cards.map(card=>card.dataset.homeMode)),['challenge']);
  await page.getByRole('button',{name:'كل الألعاب',exact:true}).press('Enter');
  const wordCard = page.locator('[data-home-mode="word"]');
  await wordCard.tap();
  await wordCard.getByText('بتتلعب إزاي؟', {exact: true}).waitFor();

  const join = page.getByRole('link', {name: /ادخل بكود الدعوة/});
  await join.tap();
  await page.getByRole('textbox', {name: 'كود الدعوة'}).waitFor();
  await page.goBack({waitUntil: 'domcontentloaded'});

  const host = await browser.newPage({viewport:{width:320,height:720},isMobile:true,hasTouch:true});
  await host.context().grantPermissions(['microphone','notifications'],{origin:base.origin});
  const guestContext=await browser.newContext({viewport:{width:320,height:720},isMobile:true,hasTouch:true});
  const guest=await guestContext.newPage();
  await host.goto(base.href, {waitUntil:'domcontentloaded'});
  await host.getByRole('link',{name:/اعمل أوضة جديدة/}).tap();
  await host.getByLabel('اسمك في اللعبة').fill('QA host');
  await host.locator('[data-home-mode="code"]').tap();
  await host.locator('#start .alt-start summary').tap();
  await host.locator('#start label.pick').filter({hasText:'سريع'}).tap();
  await host.getByRole('button',{name:'افتح أوضة',exact:true}).tap();
  await host.getByRole('button',{name:'شارك رابط الدعوة'}).waitFor();
  const invite = await host.locator('#link').inputValue();
  await guest.goto(invite,{waitUntil:'domcontentloaded'});
  await guest.getByLabel('اسمك في اللعبة').fill('QA guest');
  await guest.getByRole('button',{name:'ادخل الأوضة',exact:true}).tap();
  await host.locator('.player-list li').filter({hasText:'QA host'}).getByText('صاحب الأوضة',{exact:true}).waitFor();
  await guest.locator('.player-list li').filter({hasText:'QA host'}).getByText('صاحب الأوضة',{exact:true}).waitFor();
  assert.equal(await guest.getByRole('button',{name:'غيّر اللعبة',exact:true}).count(),0);
  await host.getByRole('button',{name:'غيّر اللعبة',exact:true}).tap();
  const switcher=host.getByRole('dialog',{name:'غيّر اللعبة',exact:true});
  await switcher.locator('[data-home-mode="truth"]').waitFor();
  const sheetLayout=await switcher.evaluate(dialog=>{
    const body=dialog.querySelector('.change-game-scroll');
    const head=dialog.querySelector('.sheet-head');
    const footer=dialog.querySelector('.change-game-footer');
    const top=head.getBoundingClientRect().top;
    const bottom=footer.getBoundingClientRect().bottom;
    body.scrollTop=body.scrollHeight;
    return body.scrollTop>0&&head.getBoundingClientRect().top===top&&footer.getBoundingClientRect().bottom===bottom&&
      head.getBoundingClientRect().bottom<=body.getBoundingClientRect().top;
  });
  assert.equal(sheetLayout,true,'Game picker scrolls between the fixed header and save action');
  await switcher.getByRole('button',{name:'الجديد',exact:true}).press('Enter');
  await switcher.locator('[data-home-mode="challenge"] .home-mode-new').waitFor();
  assert.equal(await switcher.locator('[data-home-mode]:visible').count(),1);
  await switcher.getByRole('button',{name:'رجوع',exact:true}).tap();
  await host.getByRole('button',{name:'ابدأ اللعب'}).tap();
  for(const player of [host,guest]){
    await player.getByText('محاولة ١ من ٦',{exact:true}).waitFor();
    const nav = player.locator('#pushButton');
    await nav.waitFor();
    assert.equal(await nav.textContent(),'تنبيه');
    assert.equal(await nav.evaluate(button=>button.scrollWidth<=button.clientWidth && button.offsetHeight>=44),true);
  }
  const active = await host.locator('[data-symbol]').count() ? host : guest;
  await active.locator('.pattern-keys').evaluate(pad=>pad.scrollIntoView({block:'center'}));
  for(const [index,symbol] of [2,1,4,0].entries()){
    const button=active.locator('[data-symbol="'+symbol+'"]');
    const box=await button.boundingBox();
    assert.ok(box.width>=44 && box.height>=44);
    await button.tap();
    assert.equal(await active.locator('.pattern-slots > span').nth(index).getByRole('img').count(),1);
  }
  const codeConfirm=active.getByRole('button',{name:'أكد الترتيب'});
  const confirmBox=await codeConfirm.boundingBox(), navBox=await active.locator('.mobile-nav').boundingBox();
  assert.ok(confirmBox.y>=0 && confirmBox.y+confirmBox.height<=navBox.y,'Confirm is visible above the navigation');
  assert.equal(await codeConfirm.evaluate(button=>{
    const rect=button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
  }),true,'Confirm receives the tap at its center');
  await active.touchscreen.tap(confirmBox.x+confirmBox.width/2,confirmBox.y+confirmBox.height/2);
  for(const player of [host,guest]){
    const feedback=player.locator('.code-feedback').first();
    await feedback.waitFor();
    const counts=(await feedback.locator('dd').allTextContents()).map(value=>'٠١٢٣٤'.indexOf(value));
    assert.equal(counts.length,3);
    assert.ok(counts.every(value=>value>=0));
    assert.equal(counts.reduce((total,value)=>total+value,0),4);
  }
  await host.locator('#round-chat').tap();
  const stickers=host.locator('#chatbox');
  await stickers.locator('#sticker-toggle').tap();
  const image=await host.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=8;canvas.height=8;
    canvas.getContext('2d').fillRect(0,0,8,8);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  const file={name:'room-sticker.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')};
  await stickers.locator('#sticker-file').setInputFiles(file);
  const savedSticker=stickers.locator('#photo-shelf [data-photo][aria-current="true"]');
  await savedSticker.waitFor();
  await stickers.locator('#sticker-file').setInputFiles(file);
  await stickers.getByText('فتحنا الملصق المحفوظ. دوس عليه عشان تبعته.',{exact:true}).waitFor();
  assert.equal(await stickers.locator('#photo-shelf [data-photo]').count(),1);
  assert.equal(await savedSticker.evaluate(button=>document.activeElement===button),true);
  assert.equal(await savedSticker.evaluate(button=>{
    const send=button.getBoundingClientRect();
    const remove=button.nextElementSibling.getBoundingClientRect();
    return remove.top>=send.bottom;
  }),true);
  await savedSticker.tap();
  await stickers.getByRole('button',{name:'افتح في ملصقاتك',exact:true}).tap();
  await savedSticker.waitFor();
  assert.equal(await stickers.locator('#photo-shelf [data-photo]').count(),1);
  await stickers.getByRole('button',{name:'رجوع',exact:true}).tap();
  // Pages and the Worker are deployed independently. Wait for the Worker to expose the new room protocol.
  await host.waitForFunction(async()=>{
    try{
      const data=await api('state');
      return Array.isArray(data.state?.voiceSeats);
    }catch{return false;}
  },null,{timeout:150000,polling:3000});
  for(const player of [host,guest]){
    await player.waitForFunction(()=>voiceRoom&&voiceOutput);
    assert.equal(await player.locator('#voice-speaker').getAttribute('aria-pressed'),'true');
    assert.equal(await player.locator('#voice-mic').getAttribute('aria-pressed'),'false');
    await player.waitForFunction(()=>!voiceMicTrack);
  }
  for(const player of [host,guest])await player.waitForFunction(()=>[...voicePeers.values()].some(peer=>peer.pc.connectionState==='connected'),null,{timeout:45000});
  await guest.locator('#voice-open').press('Enter');
  await guest.locator('#voice-panel').getByRole('button',{name:'رجوع',exact:true}).press('Enter');
  await guest.waitForFunction(()=>voiceContext?.state==='running');
  await guest.locator('#voice-speaker').press('Enter');
  await guest.waitForFunction(()=>!voiceListening&&voiceOutput.gain.value===0);
  await host.locator('#voice-mic').press('Enter');
  await host.waitForFunction(()=>voiceMicTrack?.enabled);
  await host.locator('#voice-mic[data-speaking]').waitFor();
  await host.evaluate(()=>{
    Object.defineProperty(voiceMicTrack,'muted',{configurable:true,value:true});
    voiceMicTrack.dispatchEvent(new Event('mute'));
  });
  await host.locator('#voice-mic').getByText('متوقف مؤقتًا',{exact:true}).waitFor();
  await host.evaluate(()=>{
    delete voiceMicTrack.muted;
    voiceMicTrack.dispatchEvent(new Event('unmute'));
  });
  await guest.locator('#voice-talkers').getByText('QA host',{exact:true}).waitFor({timeout:20000});
  const setBackground=(page,hidden)=>page.evaluate(value=>{
    if(value)Object.defineProperty(document,'hidden',{configurable:true,value:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  await host.bringToFront();
  await host.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await host.waitForFunction(()=>voiceLive&&voiceMicActive());
  await setBackground(host,true);
  await host.waitForFunction(()=>voiceRoom&&voiceLive&&voiceMicTrack?.enabled);
  await host.waitForFunction(async()=>{
    const registration=await navigator.serviceWorker.getRegistration();
    return (await registration.getNotifications()).some(notification=>
      notification.tag.startsWith('lamma-mic-')&&notification.data?.room===voiceRoom.id);
  });
  await setBackground(host,false);
  await host.waitForFunction(async()=>{
    const registration=await navigator.serviceWorker.getRegistration();
    return !(await registration.getNotifications()).some(notification=>notification.tag.startsWith('lamma-mic-'));
  });
  await setBackground(guest,true);
  await guest.waitForFunction(()=>voiceOutput.gain.value===0&&[...voicePeers.values()].every(peer=>peer.audio?.muted));
  await setBackground(guest,false);
  await guest.locator('#voice-speaker').press('Enter');
  await setBackground(guest,true);
  await guest.waitForFunction(()=>voiceOutput.gain.value===0&&[...voicePeers.values()].some(peer=>peer.audio&&!peer.audio.muted));
  await setBackground(guest,false);
  await guest.waitForFunction(()=>voiceOutput.gain.value>0&&[...voicePeers.values()].every(peer=>peer.audio?.muted));
  await host.locator('#voice-mic').press('Enter');
  await host.waitForFunction(()=>voiceMicTrack&&!voiceMicTrack.enabled);
  await host.locator('#voice-hold').focus();
  await host.keyboard.down('Space');
  await host.waitForFunction(()=>voiceMicTrack?.enabled&&voiceHeld);
  await host.keyboard.up('Space');
  await host.waitForFunction(()=>!voiceMicTrack.enabled&&!voiceHeld);
  await host.locator('#round-chat').tap();
  await host.locator('#chat-mention').press('Enter');
  await host.getByRole('button',{name:'منشن خاص لـ QA guest',exact:true}).press('Enter');
  await host.locator('#chat input').fill('QA mention');
  await host.locator('#chat').getByRole('button',{name:'ابعت',exact:true}).press('Enter');
  await guest.getByRole('button',{name:'الشات، منشن جديد ليك'}).waitFor();
  await guest.locator('#round-chat').press('Enter');
  await guest.locator('#mention-latest').press('Enter');
  await guest.locator('.mention-mine .message-text',{hasText:'QA mention'}).waitFor();
  for(const player of [guest,host])await player.locator('#chatbox').getByRole('button',{name:'رجوع',exact:true}).press('Enter');
  const updateRoute='**/app-version.json?*';
  const newerRevision='1234567890abcdef12345678';
  const mockUpdate=route=>route.fulfill({json:{revision:newerRevision}});
  const gameProgress=player=>player.evaluate(()=>({room:invite,mode:state.mode,match:state.match,round:state.round,phase:state.phase,seat:state.i}));
  const beforeUpdate=await gameProgress(host);
  await host.bringToFront();
  await host.locator('#account-button').press('Enter');
  const versionStatus=host.locator('#app-version-status');
  assert.match(await host.locator('#app-version-current').textContent(),/^[A-F0-9]{8}$/);
  const versionCheck=host.locator('#app-version-check');
  await versionCheck.press('Enter');
  await host.waitForFunction(()=>document.querySelector('#app-version-status').textContent==='أنت على آخر نسخة.');
  await host.route(updateRoute,mockUpdate);
  await versionCheck.press('Enter');
  await versionStatus.getByText('12345678',{exact:true}).waitFor();
  await host.locator('#app-version-restart').waitFor();
  await host.unroute(updateRoute,mockUpdate);
  await Promise.all([host.waitForURL(url=>url.searchParams.get('app')===newerRevision),host.locator('#app-version-restart').press('Enter')]);
  await host.waitForFunction(()=>Number.isInteger(state?.round));
  assert.deepEqual(await gameProgress(host),beforeUpdate,'Refreshing keeps the same room, seat and round');
  await guest.route(updateRoute,mockUpdate);
  await guest.bringToFront();
  await guest.evaluate(()=>checkAppUpdate());
  await guest.locator('#app-update').waitFor();
  const beforeReopen=await gameProgress(guest);
  const reopenedAfterUpdate=await guest.context().newPage();
  await reopenedAfterUpdate.goto(base.href);
  await reopenedAfterUpdate.waitForFunction(()=>Number.isInteger(state?.round));
  assert.deepEqual(await gameProgress(reopenedAfterUpdate),beforeReopen,'Opening from the home icon restores the saved seat');
  await reopenedAfterUpdate.close();
  const finishCodeMatch=async()=>{
    const gameHeading=host.locator('#screen .round-meta');
    for(const number of ['١','٢','٣']){
      await gameHeading.getByText('الجولة '+number+' من ٣',{exact:true}).waitFor();
      await host.getByText('خيارات صاحب الأوضة',{exact:true}).tap();
      await host.getByRole('button',{name:'اقفل الجولة واعرض النتيجة',exact:true}).tap();
      for(const player of [host,guest]){
        const next=player.locator('[data-action="next"]');
        await next.waitFor();
        const point=await next.evaluate(button=>{
          button.scrollIntoView({block:'center',behavior:'instant'});
          const bounds=button.getBoundingClientRect();
          const x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
          return {x,y,tappable:button.contains(document.elementFromPoint(x,y))};
        });
        assert.ok(point.tappable,'Next round is reachable above the voice dock');
        await next.press('Enter');
      }
    }
    await host.getByRole('heading',{name:'نتيجة الماتش',exact:true}).waitFor();
  };
  await finishCodeMatch();
  await guest.getByText(/صاحب الأوضة يقدر يبدأ جولة جديدة/).waitFor();
  await host.getByRole('button',{name:'جولة جديدة',exact:true}).tap();
  await guest.getByText('محاولة ١ من ٦',{exact:true}).waitFor();
  await finishCodeMatch();
  await host.getByText('اختار لعبة تانية',{exact:true}).tap();
  await host.locator('#rematch [data-home-mode="xo"]').tap();
  await host.getByRole('button',{name:'ابدأ في نفس الأوضة',exact:true}).tap();
  for(const player of [host,guest])await player.locator('.duel-board').waitFor();
  await guest.bringToFront();
  await guest.evaluate(()=>checkAppUpdate());
  await guest.waitForFunction(()=>JSON.parse(localStorage.getItem(updateRoomKey))?.room===invite);
  const reopenedAfterGameChange=await guest.context().newPage();
  await reopenedAfterGameChange.goto(base.href);
  await reopenedAfterGameChange.locator('.duel-board').waitFor();
  const changedGame=await gameProgress(reopenedAfterGameChange);
  assert.equal(changedGame.room,beforeReopen.room);
  assert.equal(changedGame.mode,'xo');
  assert.notEqual(changedGame.match,beforeReopen.match);
  await reopenedAfterGameChange.close();
  await host.close();
  await guestContext.close();

  await page.getByRole('link', {name: /نفس الجهاز/}).tap();
  await page.getByRole('heading', {name: 'X O مع صاحبك'}).waitFor();
  await page.locator('#game-help').getByText('شوف طريقة اللعب', {exact: true}).waitFor();
  for (const cell of [1, 4, 2, 5, 3]) {
    await page.getByRole('button', {name: 'خانة ' + cell + '، فاضية', exact: true}).tap();
  }
  await page.getByText('الفائز: اللاعب الأول', {exact: true}).waitFor();
  await page.getByRole('button', {name: 'جولة جديدة', exact: true}).tap();
  await page.getByRole('button', {name: 'خانة 1، فاضية', exact: true}).waitFor();
  for (const cell of [1, 4, 2, 5, 3]) {
    await page.getByRole('button', {name: 'خانة ' + cell + '، فاضية', exact: true}).tap();
  }
  await page.getByRole('button', {name: /لعبة تانية.*وصّل أربعة/}).tap();
  await page.getByRole('heading', {name: 'وصّل أربعة مع صاحبك', exact: true}).waitFor();
  await page.goto(new URL('arcade/?game=stars', base).href, {waitUntil:'domcontentloaded'});
  await page.getByRole('heading', {name:'خطف النجوم', exact:true}).waitFor();
  const count = page.locator('#table-count');
  assert.equal(await count.getAttribute('aria-label'), 'عدد اللاعبين');
  await count.selectOption('4');
  for(let i=0;i<7;i++)await page.getByRole('button', {name:'زوّد 3', exact:true}).tap();
  await page.getByText('الفائز: لاعب 3', {exact:true}).waitFor();
  await page.getByRole('button',{name:/لعبة تانية.*هات التوأم/}).tap();
  assert.equal(await count.inputValue(),'4','The next game keeps the same four players');
  // Take one legal but slow reaction and four early taps. The result and saved record must agree.
  const reaction = await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true});
  await reaction.clock.install();
  await reaction.goto(new URL('arcade/?game=reaction&seed=99',base).href,{waitUntil:'domcontentloaded'});
  const reactionPad=reaction.locator('#reaction-pad');
  await reaction.locator('#pause').tap();
  for(let i=0;i<40&&!(await reactionPad.evaluate(button=>button.classList.contains('go')));i++)await reaction.clock.runFor(80);
  assert.equal(await reactionPad.evaluate(button=>button.classList.contains('go')),true);
  await reaction.clock.runFor(1200);
  await reactionPad.tap();
  for(let round=1;round<5;round++){
    await reaction.clock.runFor(900);
    assert.equal(await reactionPad.textContent(),'استنى!');
    await reactionPad.tap();
  }
  await reaction.clock.runFor(900);
  const result=reaction.locator('#message');
  assert.match(await result.textContent(),/عدد الضغطات الصح: 1 من 5/);
  assert.equal(await result.locator('strong').textContent(),'نقطك: 1');
  assert.equal(await result.getAttribute('data-result'),'complete');
  assert.equal(await reaction.evaluate(()=>JSON.parse(localStorage.getItem('lamma:arcade:records')).reaction[0].score),1);
  assert.equal(await result.locator('.score-record').textContent(),'أفضل نتيجة ليك: 1');
  await reaction.locator('#restart').tap();
  await reaction.locator('#pause').tap();
  for(let i=0;i<40&&!(await reactionPad.evaluate(button=>button.classList.contains('go')));i++)await reaction.clock.runFor(80);
  assert.equal(await reactionPad.evaluate(button=>button.classList.contains('go')),true);
  await reactionPad.tap();
  for(let round=1;round<5;round++){
    await reaction.clock.runFor(900);
    await reactionPad.tap();
  }
  await reaction.clock.runFor(900);
  assert.match(await result.locator('.score-record').textContent(),/كسرت رقمك بـ [1-9][0-9]* نقطة/);
  await reaction.close();
  for(const viewport of [{width:320,height:568},{width:667,height:375}]){
    const controls=await browser.newPage({viewport,isMobile:true,hasTouch:true});
    await controls.goto(new URL('arcade/?game=parking',base).href,{waitUntil:'domcontentloaded'});
    const start=controls.getByRole('button',{name:'ابدأ اللعب',exact:true});
    const startBox=await start.boundingBox();
    const howTo=controls.locator('#game-help summary');
    const guideBox=await howTo.boundingBox();
    assert.ok(startBox.height>=54&&startBox.y+startBox.height<=guideBox.y&&startBox.y+startBox.height<viewport.height,'Start is prominent above help in the first viewport');
    if(viewport.width===320){
      await controls.emulateMedia({reducedMotion:'reduce'});
      await howTo.tap();
      await controls.getByText('١ من ٣',{exact:true}).waitFor();
      await controls.getByRole('button',{name:'شغّل العرض',exact:true}).waitFor();
      await controls.locator('#demo-next').tap();
      await controls.getByText('٢ من ٣',{exact:true}).waitFor();
      await controls.keyboard.press('Escape');
      assert.equal(await howTo.evaluate(summary=>document.activeElement===summary),true);
      await controls.locator('#demo-next').waitFor({state:'hidden'});
    }
    await start.tap();
    const area=controls.locator('#canvas');
    const pad=controls.locator('#controls');
    const buttons=pad.locator('button:visible');
    assert.deepEqual(await buttons.evaluateAll(nodes=>nodes.map(button=>button.dataset.key)),['left','right','up','down','brake']);
    const fieldBox=await area.boundingBox();
    const padBox=await pad.boundingBox();
    assert.ok(fieldBox.y>=0 && fieldBox.y+fieldBox.height<=viewport.height,'Whole canvas visible while playing');
    assert.ok(padBox.y>=0 && padBox.y+padBox.height<=viewport.height,'Whole control pad visible with the canvas');
    for(const button of await buttons.all()){
      const box=await button.boundingBox();
      assert.ok(box.width>=44 && box.height>=44,'Driving buttons are touch sized');
    }
    const forward=pad.getByRole('button',{name:'قدّام',exact:true});
    const brake=pad.getByRole('button',{name:'فرامل',exact:true});
    const steer=await pad.getByRole('button',{name:'شمال',exact:true}).boundingBox();
    const forwardBox=await forward.boundingBox();
    const brakeBox=await brake.boundingBox();
    assert.ok(steer.x+steer.width<forwardBox.x && steer.height>forwardBox.height,'Steering is taller and separated from the pedals');
    assert.ok(brakeBox.y>=forwardBox.y+forwardBox.height,'The brake stays below the accelerator');
    const touch=await controls.context().newCDPSession(controls);
    await touch.send('Input.dispatchTouchEvent',{
      type:'touchStart',touchPoints:[{x:forwardBox.x+forwardBox.width/2,y:forwardBox.y+forwardBox.height/2}]
    });
    await controls.waitForFunction(()=>document.querySelector('[data-key="up"]').classList.contains('active'));
    const speed=controls.locator('#stats .stat').filter({hasText:'السرعة'}).locator('b');
    await controls.waitForFunction(()=>[...document.querySelectorAll('#stats .stat')].some(stat=>
      stat.firstChild.textContent==='السرعة' && Number(stat.lastElementChild.textContent)>25));
    assert.ok(Number(await speed.textContent())>25);
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await controls.waitForFunction(()=>!document.querySelector('[data-key="up"]').classList.contains('active'));
    await controls.waitForFunction(()=>[...document.querySelectorAll('#stats .stat')].some(stat=>
      stat.firstChild.textContent==='السرعة' && Number(stat.lastElementChild.textContent)===0));
    await controls.locator('#pause').tap();
    assert.equal(await brake.isDisabled(),true);
    if(viewport.width===320){
      const drag=controls.getByRole('button',{name:'التحكم بالسحب',exact:true});
      assert.equal(await drag.getAttribute('aria-pressed'),'true','Touch drag is enabled by default on mobile');
      await drag.tap();
      assert.equal(await drag.getAttribute('aria-pressed'),'false');
      await drag.tap();
      await controls.locator('#pause').tap();
      assert.equal(await forward.isEnabled(),true);
      const box=await area.boundingBox();
      const x=box.x+box.width/2,y=box.y+box.height*.65;
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-28}]});
      await controls.waitForFunction(()=>[...document.querySelectorAll('#stats .stat')].some(stat=>
        stat.firstChild.textContent==='السرعة' && Number(stat.lastElementChild.textContent)>20));
      assert.ok(Number(await speed.textContent())<40,'A short drag allows partial throttle');
      await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});
      await controls.waitForFunction(()=>[...document.querySelectorAll('#stats .stat')].some(stat=>
        stat.firstChild.textContent==='السرعة' && Number(stat.lastElementChild.textContent)>50));
      await touch.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
      await controls.waitForFunction(()=>[...document.querySelectorAll('#stats .stat')].some(stat=>
        stat.firstChild.textContent==='السرعة' && Number(stat.lastElementChild.textContent)===0));
    }
    if(await forward.isDisabled())await controls.locator('#pause').tap();
    const limiter=controls.getByRole('slider',{name:/حدّ السرعة/});
    await limiter.focus();
    await controls.keyboard.press('Home');
    assert.equal(await limiter.getAttribute('aria-valuetext'),'٣٥٪');
    await limiter.blur();
    await controls.keyboard.down('ArrowUp');
    try{
      const meter=controls.locator('#drive-speed');
      await controls.waitForFunction(()=>document.querySelector('#drive-speed').value===35);
      assert.equal(await meter.evaluate(element=>element.value),35);
    }finally{await controls.keyboard.up('ArrowUp');}
    const otherSteer=await pad.getByRole('button',{name:'يمين',exact:true}).boundingBox();
    const point=box=>({x:box.x+box.width/2,y:box.y+box.height/2});
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(steer)]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(otherSteer)]});
    assert.equal(await pad.locator('[data-key="right"]').evaluate(button=>button.classList.contains('active')),true);
    assert.equal(await pad.locator('[data-key="left"]').evaluate(button=>button.classList.contains('active')),false);
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.equal(await pad.locator('button.active').count(),0);
    await touch.detach();
    await controls.close();
  }
  const direction=await browser.newPage({viewport:{width:360,height:720},isMobile:true,hasTouch:true});
  await direction.goto(new URL('arcade/?game=parking',base).href,{waitUntil:'domcontentloaded'});
  await direction.locator('#pause').tap();
  const field=await direction.locator('#canvas').boundingBox();
  const center={x:field.x+field.width*.5,y:field.y+field.height*.45};
  const steeringTouch=await direction.context().newCDPSession(direction);
  // The car starts facing up at y=345. A downward swipe must take it down the screen.
  await steeringTouch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
  await steeringTouch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...center,y:center.y+30}]});
  await direction.waitForFunction(()=>{
    const ctx=document.querySelector('#canvas').getContext('2d');
    const pixels=ctx.getImageData(55,370,40,20).data;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]===247&&pixels[i+1]===163&&pixels[i+2]===187)return true;
    return false;
  });
  await steeringTouch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await direction.goto(new URL('arcade/?game=race',base).href,{waitUntil:'domcontentloaded'});
  await direction.locator('#pause').tap();
  const track=await direction.locator('#canvas').boundingBox();
  const swipe={x:track.x+track.width*.5,y:track.y+track.height*.5};
  await steeringTouch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[swipe]});
  await steeringTouch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...swipe,x:swipe.x+34}]});
  await steeringTouch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await direction.waitForFunction(()=>{
    const ctx=document.querySelector('#canvas').getContext('2d');
    const pixels=ctx.getImageData(424,310,12,20).data;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]===247&&pixels[i+1]===163&&pixels[i+2]===187)return true;
    return false;
  });
  await direction.close();
  await page.goto(new URL('arcade/?game=connect4&opponent=local',base).href,{waitUntil:'domcontentloaded'});
  const columns=page.locator('.connect-columns');
  assert.equal(await columns.getByRole('button').count(),7);
  const slotWidths=await columns.locator('.connect-slot').evaluateAll(slots=>slots.map(slot=>slot.getBoundingClientRect().width));
  assert.equal(slotWidths.length,42);
  assert.ok(Math.min(...slotWidths)>=30&&Math.max(...slotWidths)-Math.min(...slotWidths)<1,'All slots are large and consistent on phones');

  await columns.getByRole('button',{name:/^عمود ٣، فاضي$/}).tap();
  assert.equal(await columns.getByRole('button',{name:/^عمود ٣،.*أحمر/}).locator('[data-piece="0"]').count(),1);
  const connectHost=await browser.newPage({viewport:{width:360,height:720},isMobile:true,hasTouch:true});
  const connectGuest=await browser.newPage({viewport:{width:360,height:720},isMobile:true,hasTouch:true});
  await connectHost.goto(base.href,{waitUntil:'domcontentloaded'});
  await connectHost.getByRole('link',{name:/اعمل أوضة جديدة/}).tap();
  await connectHost.getByLabel('اسمك في اللعبة').fill('QA connect host');
  await connectHost.locator('[data-home-mode="connect4"]').tap();
  await connectHost.getByRole('button',{name:'افتح أوضة',exact:true}).tap();
  await connectHost.getByRole('button',{name:'شارك رابط الدعوة'}).waitFor();
  await connectGuest.goto(await connectHost.locator('#link').inputValue(),{waitUntil:'domcontentloaded'});
  await connectGuest.getByLabel('اسمك في اللعبة').fill('QA connect guest');
  await connectGuest.getByRole('button',{name:'ادخل الأوضة',exact:true}).tap();
  await connectHost.getByRole('button',{name:'ابدأ اللعب'}).tap();
  for(const player of [connectHost,connectGuest]){
    await player.locator('.connect-columns').waitFor();
    assert.equal(await player.locator('.connect-columns button').count(),7);
  }
  const first=await connectHost.locator('.connect-columns button:enabled').count()?connectHost:connectGuest;
  await first.locator('[data-duel-cell="2"]').tap();
  for(const player of [connectHost,connectGuest]){
    await player.locator('[data-duel-cell="2"] [data-piece="0"]').waitFor();
  }
  await connectHost.close();
  await connectGuest.close();
  const roomApi=new URL('/api',worker);
  async function roomRequest(body){
    const response=await fetch(roomApi,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
    const result=await response.json();
    assert.equal(response.status,200,JSON.stringify(result));
    return result;
  }
  async function prepareRoom(mode,activities){
    const host=await roomRequest({action:'create',rounds:3,mode,activities,name:'QA host'});
    const guest=await roomRequest({action:'join',id:host.id,code:host.state.inviteCode,name:'QA guest'});
    const {state}=await roomRequest({action:'start',id:host.id,token:host.token});
    return {host,guest,state};
  }
  async function roomPage(seat,isMobile=true){
    const player=await browser.newPage({viewport:{width:320,height:640},isMobile,hasTouch:isMobile});
    await player.addInitScript(({id,token})=>sessionStorage.setItem('eshara:'+id,JSON.stringify(token)),{id:seat.id,token:seat.token});
    await player.goto(new URL('?room='+seat.id,base).href,{waitUntil:'domcontentloaded'});
    return player;
  }
  const challengeRoom=await prepareRoom('challenge');
  const {from,to}=challengeRoom.state.challenge;
  const challengeSeats=[challengeRoom.host,challengeRoom.guest];
  const asker=await roomPage(challengeSeats[from]);
  const responder=await roomPage(challengeSeats[to]);
  for(const player of [asker,responder]){
    const roles=player.locator('.challenge-pair');
    await roles.getByText(challengeRoom.state.names[from],{exact:true}).waitFor();
    await roles.getByText(challengeRoom.state.names[to],{exact:true}).waitFor();
  }
  await asker.getByRole('button',{name:'سؤال عشوائي',exact:true}).waitFor();
  await responder.getByRole('heading',{name:/بيختار السؤال/}).waitFor();
  assert.equal(await asker.locator('[data-challenge-choice]').count(),0);
  assert.equal(await asker.locator('.challenge-options-view li').count(),0);
  assert.equal(await responder.locator('[data-challenge-choice]').count(),0);
  for(const player of [asker,responder]){
    const controls=player.locator('.room-dock #room-voice');
    await controls.locator('#voice-speaker').waitFor();
    assert.equal(await player.locator('#screen #room-voice').count(),0);
    const isAnchored=()=>controls.evaluate(voice=>{
      const dock=voice.closest('.room-dock');
      const nav=dock.querySelector('.mobile-nav');
      const voiceBottom=voice.getBoundingClientRect().bottom;
      return getComputedStyle(dock).position==='fixed'&&Math.abs(voiceBottom-nav.getBoundingClientRect().top)<2;
    });
    assert.equal(await isAnchored(),true,'Voice controls sit directly above navigation');
    await player.locator('#screen').evaluate(element=>element.scrollIntoView({block:'end'}));
    assert.equal(await isAnchored(),true,'Voice remains anchored while the round scrolls');
    await player.waitForFunction(()=>voiceRoom&&!voiceMicTrack);
    assert.equal(await controls.locator('#voice-speaker').getAttribute('aria-pressed'),'true');
  }
  await asker.getByText('اكتب سؤالك',{exact:true}).press('Enter');
  await asker.locator('#challenge-question-text').fill('نعمل إيه الجمعة؟');
  await asker.getByRole('button',{name:'كمّل للاختيارات',exact:true}).press('Enter');
  await responder.getByRole('heading',{name:/بيجهّز الاختيارات/}).waitFor();
  assert.equal(await responder.locator('[data-challenge-choice]').count(),0);
  await asker.locator('#challenge-first').fill('نتمشى');
  await asker.locator('#challenge-second').fill('نتفرج على فيلم');
  await asker.getByRole('button',{name:'اعرض الاختيارات',exact:true}).press('Enter');
  await responder.getByRole('button',{name:'نتمشى',exact:true}).waitFor();
  await asker.locator('.challenge-options-view').getByText('نتمشى',{exact:true}).waitFor();
  await responder.getByRole('button',{name:'عدّي السؤال',exact:true}).press('Enter');
  for(const player of [asker,responder]){
    await player.getByText('التحدّي اتعدّى.',{exact:true}).waitFor();
  }
  await asker.locator('[data-challenge-penalty]').first().waitFor();
  assert.equal(await asker.locator('[data-challenge-penalty]').count(),3);
  assert.equal(await responder.locator('[data-challenge-penalty]').count(),0);
  await asker.locator('#challenge-penalty-text').fill('اعمل صوت قطة');
  await asker.getByRole('button',{name:'ابعت العقاب',exact:true}).press('Enter');
  await responder.getByText('اعمل صوت قطة',{exact:false}).waitFor();
  assert.equal(await asker.getByText('اعمل صوت قطة',{exact:false}).count(),0);
  await roomRequest({action:'advance',id:challengeRoom.host.id,token:challengeRoom.host.token,round:0});
  const nextChallenge=(await roomRequest({action:'state',id:challengeRoom.host.id,token:challengeRoom.host.token})).state.challenge;
  const nextResponder=nextChallenge.to===to?responder:asker;
  const nextAsker=nextChallenge.from===from?asker:responder;
  await nextAsker.getByRole('button',{name:'سؤال عشوائي',exact:true}).press('Enter');
  const firstOption=await nextResponder.locator('[data-challenge-choice="0"]').textContent();
  await nextResponder.locator('[data-challenge-choice="0"]').press('Enter');
  for(const player of [asker,responder])await player.getByRole('status').filter({hasText:'اختار '+firstOption}).waitFor();
  await asker.close();
  await responder.close();
  const orderRoom=await prepareRoom('surprise',['order']);
  const orderPlayer=await roomPage(orderRoom.host);
  const roster=orderPlayer.locator('#room-players');
  await roster.waitFor();
  assert.equal(await roster.evaluate(node=>node.open),false);
  await roster.locator('summary').tap();
  assert.equal(await roster.locator('[data-room-roster] li').count(),2);
  await roster.locator('summary').tap();
  const orderCards=orderPlayer.locator('[data-order]');
  const confirm=orderPlayer.getByRole('button',{name:'ثبّت الترتيب',exact:true});
  await orderCards.first().waitFor();
  assert.equal(await confirm.isDisabled(),true);
  for(const card of await orderCards.all())await card.tap();
  assert.equal(await orderCards.nth(2).getAttribute('aria-pressed'),'true');
  await orderCards.nth(1).tap();
  assert.equal(await orderCards.nth(2).locator('.order-rank').textContent(),'٢');
  assert.equal(await confirm.isDisabled(),true);
  await orderCards.nth(1).tap();
  await confirm.tap();
  await orderPlayer.getByText(/اختيارك:/).waitFor();

  await orderPlayer.close();
  const chatPlayer=await roomPage(orderRoom.host);
  const chatTrigger=chatPlayer.locator('#round-chat');
  await chatTrigger.waitFor();
  await chatTrigger.tap();
  const composer=chatPlayer.locator('#chat');
  const message=composer.getByRole('textbox',{name:'رسالة'});
  const send=composer.getByRole('button',{name:'ابعت',exact:true});
  await message.fill('رسالة اختبار');
  const inputBox=await message.boundingBox();
  const sendBox=await send.boundingBox();
  assert.ok(inputBox.width>160 && sendBox.height>=44 && Math.abs(inputBox.y-sendBox.y)<4);
  await message.press('Enter');
  const log=chatPlayer.locator('#messages');
  await log.locator('.bubble.own',{hasText:'رسالة اختبار'}).waitFor();
  for(let i=1;i<=7;i++)await roomRequest({action:'say',id:orderRoom.host.id,token:orderRoom.guest.token,message:'رسالة سابقة '+i});
  await log.locator('.bubble',{hasText:'رسالة سابقة 7'}).waitFor();
  await log.evaluate(element=>{element.scrollTop=0;});
  await roomRequest({action:'say',id:orderRoom.host.id,token:orderRoom.guest.token,message:'رسالة جديدة في آخر الشات'});
  const latest=chatPlayer.locator('#chat-latest');
  await latest.waitFor();
  assert.equal(await log.evaluate(element=>element.scrollTop),0);
  await latest.press('Enter');
  await latest.waitFor({state:'hidden'});
  assert.ok(await log.evaluate(element=>element.scrollTop)>0);
  await chatPlayer.close();

  const sketchRoom=await prepareRoom('sketch');
  const artist=await roomPage(sketchRoom.state.artist===0?sketchRoom.host:sketchRoom.guest,false);
  const guesser=await roomPage(sketchRoom.state.artist===0?sketchRoom.guest:sketchRoom.host);
  const waiting=guesser.locator('#sketch-wait-status');
  await waiting.waitFor();
  assert.equal(await guesser.locator('#sketch-board').count(),0);
  const board=artist.locator('#sketch-board');
  const publish=artist.getByRole('button',{name:'ابعت الرسمة',exact:true});
  await board.waitFor();
  assert.equal(await publish.isDisabled(),true);
  const palette=artist.locator('.sketch-tools .ink');
  assert.equal(await palette.count(),5);
  await palette.nth(2).click();
  assert.equal(await palette.nth(2).getAttribute('aria-pressed'),'true');
  await board.click();
  assert.equal(await publish.isDisabled(),false);
  await guesser.getByText('بيحرّك القلم دلوقتي',{exact:true}).waitFor({timeout:15000});
  await artist.getByRole('button',{name:'تراجع',exact:true}).click();
  assert.equal(await publish.isDisabled(),true);
  const rectangle=artist.locator('[data-sketch-tool="rectangle"]');
  await rectangle.click();
  assert.equal(await rectangle.getAttribute('aria-pressed'),'true');
  await artist.locator('#sketch-size').selectOption('2');
  await board.scrollIntoViewIfNeeded();
  const canvasBox=await board.boundingBox();
  await artist.mouse.move(canvasBox.x+35,canvasBox.y+20);
  await artist.mouse.down();
  await artist.mouse.move(canvasBox.x+100,canvasBox.y+75,{steps:5});
  await artist.mouse.up();
  const bounds=()=>artist.evaluate(()=>{
    const {left,right,top,bottom}=sketchGeometry(sketchDraft.strokes[0]);
    return {left,right,top,bottom};
  });
  const originalShape=await bounds();
  const dragShape=async(tool,dx,dy)=>{
    await artist.locator('[data-sketch-tool="'+tool+'"]').press('Enter');
    await board.scrollIntoViewIfNeeded();
    const box=await board.boundingBox();
    const shape=await bounds();
    const x=box.x+shape.right*box.width/255,y=box.y+shape.bottom*box.height/255;
    await artist.mouse.move(x,y);
    await artist.mouse.down();
    await artist.mouse.move(x+dx,y+dy,{steps:4});
    await artist.mouse.up();
  };
  await dragShape('move',18,12);
  const moved=await bounds();
  assert.ok(moved.left>originalShape.left&&moved.top>originalShape.top);
  assert.equal(moved.right-moved.left,originalShape.right-originalShape.left);
  await dragShape('stretch',20,15);
  const stretched=await bounds();
  assert.ok(stretched.right>moved.right&&stretched.bottom>moved.bottom);
  await artist.getByRole('button',{name:'تراجع',exact:true}).press('Enter');
  assert.deepEqual(await bounds(),moved);
  await artist.getByRole('button',{name:'تكبير',exact:true}).press('Enter');
  await artist.locator('[data-sketch-tool="pan"]').waitFor();
  assert.ok(await board.evaluate(canvas=>canvas.clientWidth>canvas.parentElement.clientWidth));
  await artist.locator('[data-sketch-tool="pan"]').press('Enter');
  const viewport=artist.locator('.sketch-viewport');
  await viewport.scrollIntoViewIfNeeded();
  const zoomedBoard=await viewport.boundingBox();
  const scrollBefore=await viewport.evaluate(element=>element.scrollLeft);
  await artist.mouse.move(zoomedBoard.x+zoomedBoard.width/2,zoomedBoard.y+zoomedBoard.height/2);
  await artist.mouse.down();
  await artist.mouse.move(zoomedBoard.x+zoomedBoard.width/2-25,zoomedBoard.y+zoomedBoard.height/2,{steps:3});
  await artist.mouse.up();
  assert.ok(await viewport.evaluate(element=>element.scrollLeft)>scrollBefore);
  await artist.getByRole('button',{name:'إرجاع الزوم إلى الحجم الأصلي',exact:true}).press('Enter');
  assert.ok(await board.evaluate(canvas=>canvas.clientWidth===canvas.parentElement.clientWidth));
  const savedArt=await artist.evaluate(()=>sketchDraft.strokes.join('.'));
  const pixels=()=>board.evaluate(canvas=>canvas.toDataURL());
  const originalPixels=await pixels();
  await artist.locator('[data-action="sketch-enhance"]').press('Enter');
  assert.notEqual(await pixels(),originalPixels);
  assert.equal(await artist.evaluate(()=>sketchDraft.strokes.join('.')),savedArt);
  assert.equal(await guesser.locator('[data-action="sketch-enhance"]').count(),0);
  assert.equal(await guesser.locator('#sketch-board').count(),0);
  await publish.click();
  await publish.waitFor({state:'hidden'});
  await guesser.locator('#sketch-board').waitFor();
  assert.equal(await guesser.evaluate(()=>state.art),savedArt);
  await waiting.waitFor({state:'hidden'});
  await guesser.close();
  await artist.close();
  const offlineContext=await browser.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true});
  const mobileEntry=await offlineContext.newPage();
  await mobileEntry.goto(base.href,{waitUntil:'domcontentloaded'});
  const offlineWindow=mobileEntry.waitForEvent('popup');
  await mobileEntry.getByRole('link',{name:/العب أوفلاين/}).tap();
  const mobileOffline=await offlineWindow;
  const offlineHome=new URL('offline/',base);
  await mobileOffline.waitForURL(offlineHome.href);
  await mobileOffline.getByText('الألعاب جاهزة من غير إنترنت.',{exact:true}).waitFor({timeout:20000});
  const manifest=await (await mobileOffline.request.get(new URL('manifest.webmanifest',offlineHome).href)).json();
  assert.equal(manifest.name,'لمّة لعب أوفلاين');
  assert.equal(manifest.short_name,manifest.name);
  assert.equal(manifest.display,'standalone');
  const offlineLaunch=new URL(manifest.start_url,offlineHome);
  assert.equal(offlineLaunch.href,new URL('?launch=offline',offlineHome).href);
  await mobileOffline.locator('#offline-install-instructions summary').tap();
  assert.match(await mobileOffline.locator('#offline-install-instructions').textContent(),/Safari/);
  await mobileOffline.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/offline/sw.js'));
  await mobileOffline.close();
  await mobileEntry.close();
  await offlineContext.setOffline(true);
  const reopened=await offlineContext.newPage();
  await reopened.goto(offlineLaunch.href,{waitUntil:'domcontentloaded'});
  const resumeOnline=reopened.getByRole('link',{name:/العب أونلاين/});
  assert.equal(await resumeOnline.getAttribute('href'),'https://tarek1482000.github.io/isharet-etnein/');
  await resumeOnline.tap();
  await reopened.getByText(/وصّل النت عشان تفتح لمّة لعب أونلاين/).waitFor();
  assert.equal(reopened.url(),offlineLaunch.href);
  await reopened.locator('[data-game="xo"]').tap();
  await reopened.locator('#board button').first().tap();
  await reopened.locator('#board button').filter({hasText:'⭕'}).first().waitFor();
  await reopened.locator('#opponent').selectOption('local');
  for(const cell of [1,4,2,5,3])await reopened.getByRole('button',{name:'خانة '+cell+'، فاضية',exact:true}).tap();
  await reopened.getByRole('button',{name:/لعبة تانية.*وصّل أربعة/}).tap();
  await reopened.getByRole('heading',{name:'وصّل أربعة مع صاحبك',exact:true}).waitFor();
  await reopened.locator('#back').tap();
  await reopened.locator('[data-game="stones"]').tap();
  await reopened.getByRole('button',{name:'خد 1',exact:true}).tap();
  await reopened.waitForFunction(()=>{
    const status=document.querySelector('#table-status').textContent;
    return status.startsWith('دورك')&&Number(status.match(/فاضل (\d+)/)?.[1])<20;
  });
  await reopened.locator('#back').tap();
  await reopened.locator('[data-game="slide"]').tap();
  await reopened.locator('#table-field button:enabled').first().tap();
  await reopened.getByText('حركاتك: 1',{exact:true}).waitFor();
  await offlineContext.close();

  const offlineDownload=await browser.newPage();
  await offlineDownload.goto(new URL('arcade/',base).href,{waitUntil:'domcontentloaded'});
  const offlineLink=offlineDownload.getByRole('link',{name:'نزّل ملف الكمبيوتر',exact:true});
  const fileEvent=offlineDownload.waitForEvent('download');
  await offlineLink.click();
  const standalone=await fileEvent;
  const files=await mkdtemp(joinPath(tmpdir(),'lamma-pages-offline-'));
  const offlinePath=joinPath(files,'lamma-offline.html');
  await standalone.saveAs(offlinePath);
  await offlineDownload.close();
  const offlineArcade=await browser.newPage({viewport:{width:360,height:720}});
  try{
    await offlineArcade.context().setOffline(true);
    await offlineArcade.goto(pathToFileURL(offlinePath).href);
    await offlineArcade.getByRole('link',{name:/العب أونلاين/}).waitFor();
    await offlineArcade.locator('[data-game="xo"]').click();
    const field=offlineArcade.locator('#board button');
    await field.first().click();
    await field.filter({hasText:'⭕'}).first().waitFor();
    assert.equal(await offlineArcade.locator('[data-online-only]').first().isVisible(),false);
  }finally{
    await offlineArcade.close();
    await rm(files,{recursive:true,force:true});
  }

  const recoveryPage=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true});
  let recoveryLoginCount=0;
  await recoveryPage.route(worker.href,async route=>{
    if(route.request().method()==='OPTIONS')return route.continue();
    const body=route.request().method()==='POST'?route.request().postDataJSON():null;
    const headers={'Access-Control-Allow-Origin':base.origin};
    if(body?.action==='login'){
      if(body.username==='legacy-no-email')return route.fulfill({json:{profile:{username:body.username,gender:'unsure'},emailLinkAvailable:true},headers});
      recoveryLoginCount++;
      return route.fulfill({json:{error:'استنى لحد ما العداد يخلص.',retryAfter:2},status:429,headers});
    }
    if(body?.action==='register'){
      assert.equal(body.email,'new-account@example.com');
      return route.fulfill({json:{profile:{username:'qa-new-account',gender:'unsure'},emailLinkAvailable:true,signupEmailVerification:{email:body.email,sent:true}},headers});
    }
    if(body?.action==='password-reset-request'){
      assert.equal(body.username,'qa-recovery');
      assert.equal(body.email,'recovery@example.com');
      return route.fulfill({json:{sent:true},headers});
    }
    if(body?.action==='password-reset-confirm'){
      assert.equal(body.code,'12345678');
      assert.equal(body.newPassword,'new-secret');
      return route.fulfill({json:{reset:true},headers});
    }
    return route.fulfill({json:{profile:null,emailLinkAvailable:true},headers});
  });
  await recoveryPage.goto(base.href,{waitUntil:'domcontentloaded'});
  await recoveryPage.getByRole('button',{name:'دخول',exact:true}).tap();
  const login=recoveryPage.locator('#account-form');
  await login.getByLabel('اسم المستخدم',{exact:true}).fill('qa-recovery');
  await login.getByLabel('كلمة السر',{exact:true}).fill('wrong-secret');
  const loginAction=login.getByRole('button',{name:'سجّل دخول',exact:true});
  await loginAction.press('Enter');
  const timer=recoveryPage.locator('#account-wait');
  await timer.waitFor();
  assert.match(await timer.getByRole('timer').textContent(),/^0:0[12]$/);
  assert.equal(await loginAction.isDisabled(),true);
  await timer.waitFor({state:'hidden'});
  assert.equal(await loginAction.isEnabled(),true);
  assert.equal(recoveryLoginCount,1);
  await recoveryPage.getByRole('button',{name:'نسيت كلمة السر؟'}).tap();
  const resetForm=recoveryPage.locator('#account-recovery-form');
  await recoveryPage.getByText('كود الاسترجاع بيتبعت بس للإيميل اللي أكّدته على حسابك قبل كده.',{exact:true}).waitFor();
  const noEmail=recoveryPage.locator('#recovery-no-email');
  await noEmail.locator('summary').tap();
  await noEmail.getByText(/استرجاع الحساب محتاج تحقق إداري/).waitFor();
  assert.equal(await resetForm.isVisible(),false);
  await noEmail.getByRole('button',{name:'رجوع لتسجيل الدخول',exact:true}).tap();
  await login.waitFor();
  await recoveryPage.getByRole('button',{name:'نسيت كلمة السر؟'}).tap();
  assert.equal(await resetForm.getByLabel('اسم المستخدم',{exact:true}).inputValue(),'qa-recovery');
  await resetForm.getByLabel('الإيميل المرتبط بالحساب').fill('recovery@example.com');
  await resetForm.getByRole('button',{name:'ابعت كود الاسترجاع'}).press('Enter');
  await recoveryPage.getByRole('button',{name:'صحّح الاسم أو الإيميل',exact:true}).tap();
  assert.equal(await resetForm.getByLabel('الإيميل المرتبط بالحساب').evaluate(input=>input.readOnly),false);
  await resetForm.getByRole('button',{name:'ابعت كود الاسترجاع'}).press('Enter');
  await resetForm.getByLabel('كود الاسترجاع من ٨ أرقام').fill('١٢٣٤٥٦٧٨');
  await resetForm.getByLabel('كلمة السر الجديدة',{exact:true}).fill('new-secret');
  await resetForm.getByLabel('اكتب كلمة السر الجديدة تاني').fill('new-secret');
  await resetForm.getByRole('button',{name:'احفظ كلمة السر الجديدة'}).press('Enter');
  await recoveryPage.getByText('كلمة السر اتغيّرت. سجّل دخول بكلمة السر الجديدة.').waitFor();
  assert.equal(await login.getByLabel('اسم المستخدم',{exact:true}).inputValue(),'qa-recovery');
  await recoveryPage.getByRole('button',{name:'اعمل حساب جديد',exact:true}).tap();
  await login.getByLabel('اسم المستخدم',{exact:true}).fill('qa-new-account');
  await login.getByLabel('كلمة السر',{exact:true}).fill('another-secret');
  await login.getByLabel('الإيميل (مطلوب)',{exact:true}).fill('new-account@example.com');
  await login.getByLabel('الوصف (مطلوب)',{exact:true}).selectOption('unsure');
  await login.getByRole('button',{name:'اعمل الحساب',exact:true}).press('Enter');
  const signupCode=recoveryPage.locator('#account-email-code');
  await signupCode.waitFor();
  await recoveryPage.waitForFunction(()=>document.activeElement?.id==='account-email-code');
  assert.equal(await recoveryPage.locator('#account-email-pending').textContent(),'new-account@example.com');
  await recoveryPage.keyboard.press('Escape');
  assert.equal(await signupCode.isVisible(),true);
  await recoveryPage.locator('#account-panel [data-close]').press('Enter');
  await recoveryPage.getByRole('button',{name:'دخول',exact:true}).tap();
  await login.getByLabel('اسم المستخدم',{exact:true}).fill('legacy-no-email');
  await login.getByLabel('كلمة السر',{exact:true}).fill('legacy-secret');
  await login.getByRole('button',{name:'سجّل دخول',exact:true}).press('Enter');
  const legacyEmail=recoveryPage.locator('#account-email-address');
  await legacyEmail.waitFor();
  assert.equal(await legacyEmail.inputValue(),'');
  await recoveryPage.waitForFunction(()=>document.activeElement?.id==='account-email-address');
  await recoveryPage.close();

  const profilePage=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true});
  let accountUsername='qa_profile',accountEmail='before@example.com',pendingEmail;
  await profilePage.route(worker.href,async route=>{
    const request=route.request();
    if(request.method()==='OPTIONS')return route.continue();
    const data=request.method()==='POST'?request.postDataJSON():null;
    const headers={'Access-Control-Allow-Origin':base.origin};
    if(data?.action==='email-request'){
      assert.equal(data.currentPassword,undefined);
      pendingEmail=data.email;
      return route.fulfill({json:{sent:true},headers});
    }
    if(data?.action==='email-confirm'){
      if(data.code!=='123456')return route.fulfill({status:400,json:{error:'الكود غلط. جرّب تاني.'},headers});
      assert.equal(data.previousCode,'654321');
      accountEmail=pendingEmail;
    }else if(data?.action==='profile-rename'){
      if(data.username==='already_taken')return route.fulfill({status:409,json:{error:'اسم المستخدم ده مستخدم بالفعل. اختار اسم تاني.',code:'username-taken'},headers});
      accountUsername=data.username;
    }else if(data?.action==='account-delete'){
      assert.equal(data.confirm,true);
      if(data.currentPassword!=='new-password')return route.fulfill({status:403,json:{error:'كلمة السر الحالية غلط.',code:'wrong-password'},headers});
      return route.fulfill({json:{profile:null,deleted:true},headers});
    }else if(data?.action==='profile-edit'){
      assert.equal(data.currentPassword,'qa-password');
      assert.equal(data.newPassword,'new-password');
    }else assert.equal(data,null);
    await route.fulfill({json:{profile:{username:accountUsername,gender:'unsure',avatar:null,email:accountEmail},emailLinkAvailable:true},headers});
  });
  await profilePage.goto(base.href,{waitUntil:'domcontentloaded'});
  await profilePage.getByRole('button',{name:'حسابي',exact:true}).tap();
  const settings=profilePage.locator('#account-panel');
  const emailCard=settings.locator('#account-email-edit');
  await emailCard.getByText('before@example.com',{exact:true}).waitFor();
  assert.equal(await settings.evaluate(dialog=>dialog.scrollWidth<=dialog.clientWidth),true);
  await emailCard.locator('summary').tap();
  await emailCard.getByLabel('الإيميل الجديد',{exact:true}).fill('updated@example.com');
  await emailCard.getByRole('button',{name:'ابعت كود التأكيد',exact:true}).press('Enter');
  await emailCard.getByText('updated@example.com',{exact:true}).waitFor();
  await emailCard.locator('#account-email-current').getByText('before@example.com',{exact:true}).waitFor();
  const code=emailCard.getByLabel('كود التأكيد',{exact:true});
  const confirmEmail=emailCard.getByRole('button',{name:'أكّد الإيميل',exact:true});
  await emailCard.getByLabel('كود الموافقة من إيميلك الحالي').fill('٦٥٤٣٢١');
  await code.fill('000000');
  await confirmEmail.press('Enter');
  await emailCard.getByText('الكود غلط. جرّب تاني.').waitFor();
  await code.fill('١٢٣٤٥٦');
  await confirmEmail.press('Enter');
  await emailCard.getByText('الإيميل اتأكد واتربط بحسابك.').waitFor();
  await emailCard.locator('#account-email-current').getByText('updated@example.com',{exact:true}).waitFor();

  await settings.getByText('صورة حسابك',{exact:true}).tap();
  assert.equal(await emailCard.getAttribute('open'),null);
  const picture=await profilePage.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=16;canvas.height=10;
    const context=canvas.getContext('2d');context.fillStyle='#3975aa';context.fillRect(0,0,16,10);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await settings.locator('#account-photo').setInputFiles({name:'preview.png',mimeType:'image/png',buffer:Buffer.from(picture,'base64')});
  const preview=settings.getByRole('img',{name:'معاينة الصورة الجديدة'});
  await preview.waitFor();
  await profilePage.waitForFunction(()=>document.querySelector('#account-photo-preview').naturalWidth===10);
  assert.ok((await preview.boundingBox()).width>=140);
  assert.equal(await settings.getByRole('button',{name:'احفظ الصورة',exact:true}).isEnabled(),true);

  await settings.getByText('غيّر اسم المستخدم',{exact:true}).tap();
  const renameField=settings.getByLabel('اسم المستخدم الجديد',{exact:true});
  await renameField.fill('already_taken');
  await settings.getByRole('button',{name:'احفظ الاسم الجديد',exact:true}).press('Enter');
  await settings.getByText('اسم المستخدم ده مستخدم بالفعل. اختار اسم تاني.',{exact:true}).waitFor();
  assert.equal(await renameField.inputValue(),'already_taken');
  assert.equal(await renameField.getAttribute('aria-invalid'),'true');
  await renameField.fill('qa_renamed');
  await settings.getByRole('button',{name:'احفظ الاسم الجديد',exact:true}).press('Enter');
  await settings.getByText(/استخدم الاسم الجديد في تسجيل الدخول/).waitFor();
  assert.match(await settings.locator('#account-identity').textContent(),/qa_renamed/);

  await settings.getByText('غيّر كلمة السر',{exact:true}).tap();
  await settings.locator('#profile-current-password').fill('qa-password');
  await settings.locator('#profile-new-password').fill('new-password');
  await settings.getByRole('button',{name:'احفظ كلمة السر',exact:true}).press('Enter');
  await settings.getByText('كلمة السر اتغيّرت. استخدم الكلمة الجديدة في تسجيل الدخول.').waitFor();
  await settings.getByText('حذف الحساب',{exact:true}).tap();
  const removeAccount=settings.locator('#account-delete-form');
  const deletePassword=removeAccount.getByLabel('كلمة السر الحالية',{exact:true});
  await deletePassword.fill('wrong-password');
  await removeAccount.getByRole('checkbox').check();
  await removeAccount.getByRole('button',{name:'احذف حسابي نهائي'}).press('Enter');
  await removeAccount.getByText('كلمة السر الحالية غلط.',{exact:true}).waitFor();
  await deletePassword.fill('new-password');
  await removeAccount.getByRole('button',{name:'احذف حسابي نهائي'}).press('Enter');
  await settings.getByText('حسابك اتحذف واتقفلت جلساتك.',{exact:true}).waitFor();
  await settings.getByRole('button',{name:'سجّل دخول',exact:true}).waitFor();
  await profilePage.close();
  console.log('Live checks passed: Pages, Worker CORS, backdrop and keyboard dismissal, signup recovery, offline feedback, invites, online code, local play, portrait and landscape driving, Connect Four, order cards, drawing and chat.');
} finally {
  await browser.close();
}
