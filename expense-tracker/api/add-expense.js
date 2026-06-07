// POST /api/add-expense
// 新增一筆記帳到 Notion 資料庫。
//
// 請求 body (JSON):
//   { amount, type, category, date, payment, note }
//   - amount   數字，必填（正數）
//   - type     "支出" 或 "收入"，預設 "支出"
//   - category 分類名稱（字串）
//   - date     "YYYY-MM-DD"，預設今天
//   - payment  付款方式（字串）
//   - note     備註（字串）
//
// 若啟用 APP_PIN，需在 header 帶 X-App-Pin，或在 body 帶 pin。

import { getConfig, checkPin, notionFetch, setCors, PROPS } from '../lib/notion.js';

export default async function handler(req, res) {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') {
        return res.status(405).json({ error: '只接受 POST' });
    }

    try {
        const { token, dbId } = getConfig();
        checkPin(req);

        const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
        let { amount, type, category, date, payment, note } = body;

        amount = Number(amount);
        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({ error: '金額無效，請輸入大於 0 的數字' });
        }
        type = type || '支出';
        date = (date && /^\d{4}-\d{2}-\d{2}/.test(date)) ? date : todayLocal();

        // 標題：有備註用備註，否則用「分類 + 金額」。
        const title = (note && note.trim())
            ? note.trim()
            : `${category || '未分類'} ${amount}`;

        const properties = {
            [PROPS.title]: { title: [{ text: { content: title } }] },
            [PROPS.amount]: { number: amount },
            [PROPS.date]: { date: { start: date } },
        };
        if (type) properties[PROPS.type] = { select: { name: String(type) } };
        if (category) properties[PROPS.category] = { select: { name: String(category) } };
        if (payment) properties[PROPS.payment] = { select: { name: String(payment) } };
        if (note && note.trim()) {
            properties[PROPS.note] = { rich_text: [{ text: { content: note.trim() } }] };
        }

        const data = await notionFetch('/pages', token, {
            method: 'POST',
            body: JSON.stringify({ parent: { database_id: dbId }, properties }),
        });

        return res.status(200).json({ ok: true, id: data.id, url: data.url });
    } catch (err) {
        return res.status(err.status || 500).json({
            error: err.message || '伺服器錯誤',
            detail: err.detail,
        });
    }
}

function todayLocal() {
    const d = new Date();
    const tz = d.getTimezoneOffset() * 60000;
    return new Date(d - tz).toISOString().slice(0, 10);
}
