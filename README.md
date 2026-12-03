# إشارة بين اتنين

لعبة أونلاين باللهجة المصرية لـ٢ إلى ٤ لاعبين. العبوا ست جولات تجمع بين ألغاز التلميحات والاختيارات السرّية.

## التشغيل المحلي

> بيئة التطوير تحتاج Node.js 22 أو أحدث.

```sh
npm ci
npm run db:local
npm run dev
```

## النشر على Cloudflare

سجّل الدخول باستخدام Wrangler. أمر النشر ينشئ قاعدة D1 ويربطها بالتطبيق لو مفيش قاعدة مربوطة بالفعل. طبّق ترحيل قاعدة البيانات بعد أول نشر.

```sh
npx wrangler login
npm run deploy
npm run db:remote
```

افتح رابط التطبيق اللي بيظهر في مخرجات النشر. افتح أوضة، شارك رابط الدعوة، واضغط «ابدأ اللعب» بعد دخول اللاعبين.

## تحديث اللعبة المنشورة


المستودع ده هو النسخة المعتمدة من الكود. بعد ربط العامل الحالي بمستودع GitHub في Cloudflare Workers Builds، التحديثات على فرع main بتتنشر على نفس رابط اللعبة.

إعدادات Workers Builds:

- Production branch: main
- Root directory: /
- Build command: npm run build && node --check dist/server/index.js
- Deploy command: npx wrangler deploy

لو تغيّر مخطط D1، طبّق الترحيلات على قاعدة الإنتاج قبل نشر الكود اللي بيعتمد عليها.

