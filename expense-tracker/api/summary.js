// GET /api/summary
// 回傳本月的收入/支出統計與最近幾筆記錄，給網頁首頁顯示。
//
// 若啟用 APP_PIN，需在 header 帶 X-App-Pin。

import { getConfig, checkPin, notionFetch, setCors, PROPS } from '../lib/notion.js';

export default async function handler(req, res) {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'GET') {
        return res.status(405).json({ error: '只接受 GET' });
    }

    try {
        const { token, dbId } = getConfig();
        checkPin(req);

        const now = new Date();
        const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;

        const data = await notionFetch(`/databases/${dbId}/query`, token, {
            method: 'POST',
            body: JSON.stringify({
                filter: { property: PROPS.date, date: { on_or_after: monthStart } },
                sorts: [{ property: PROPS.date, direction: 'descending' }],
                page_size: 30,
            }),
        });

        let income = 0;
        let expense = 0;
        const recent = [];

        for (const page of data.results) {
            const p = page.properties || {};
            const amount = p[PROPS.amount]?.number || 0;
            const type = p[PROPS.type]?.select?.name || '支出';
            const category = p[PROPS.category]?.select?.name || '';
            const date = p[PROPS.date]?.date?.start || '';
            const title = p[PROPS.title]?.title?.[0]?.plain_text || '';

            if (type === '收入') income += amount;
            else expense += amount;

            if (recent.length < 10) {
                recent.push({ title, amount, type, category, date });
            }
        }

        return res.status(200).json({
            ok: true,
            month: monthStart.slice(0, 7),
            income,
            expense,
            balance: income - expense,
            recent,
        });
    } catch (err) {
        return res.status(err.status || 500).json({
            error: err.message || '伺服器錯誤',
            detail: err.detail,
        });
    }
}
