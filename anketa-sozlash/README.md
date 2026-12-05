# O'quv markazi uchun sayt so'rovnomasi

`frontend/anketa/index.html` — soʻrovnoma sahifasi (o'zbek / rus, narx kalkulyatori bilan).

## Javoblar Telegramga o'zi kelishi uchun (bir marta, ~10 daqiqa)

1. Telegramda @BotFather → `/newbot` → bot yarating. Tokenni hech kimga yubormang.
2. Yangi botingizga `/start` yozing.
3. @userinfobot ga yozib, o'z ID raqamingizni oling.
4. https://script.google.com → New project → `apps-script.gs` kodini qo'ying.
5. Project Settings → Script properties: `BOT_TOKEN` va `CHAT_ID` ni qo'shing.
6. Deploy → New deployment → Web app. Execute as: **Me**, Who has access: **Anyone**.
7. Chiqqan `.../exec` havolasini `index.html` dagi `const ENDPOINT = "";` ichiga qo'ying.

ENDPOINT bo'sh bo'lsa, mijoz javoblarni nusxalab, Telegramda o'zi yuboradi.

## Narxlarni o'zgartirish
`index.html` ichidagi `const D = {...}`: `base` va `addons`.
