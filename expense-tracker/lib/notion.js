// 共用的 Notion API 小工具。
// API endpoints (api/*.js) 會 import 這個檔案。

export const NOTION_VERSION = '2022-06-28';

// ─── Notion 資料庫的「屬性名稱」對應 ───
// 這些名稱必須和你在 Notion 建立的資料庫欄位「完全一致」。
// 如果你想用不同的欄位名稱，可在 Vercel 環境變數覆寫（例如 PROP_AMOUNT=Amount）。
export const PROPS = {
    title: process.env.PROP_TITLE || '名稱',       // 標題 (Title)
    amount: process.env.PROP_AMOUNT || '金額',      // 數字 (Number)
    type: process.env.PROP_TYPE || '類型',         // 選取 (Select)：支出 / 收入
    category: process.env.PROP_CATEGORY || '分類',  // 選取 (Select)
    date: process.env.PROP_DATE || '日期',          // 日期 (Date)
    payment: process.env.PROP_PAYMENT || '付款方式', // 選取 (Select)
    note: process.env.PROP_NOTE || '備註',          // 文字 (Text)
};

// 檢查伺服器是否設定完成，回傳 { token, dbId } 或 throw。
export function getConfig() {
    const token = process.env.NOTION_TOKEN;
    const dbId = process.env.NOTION_DATABASE_ID;
    if (!token || !dbId) {
        const missing = [
            !token && 'NOTION_TOKEN',
            !dbId && 'NOTION_DATABASE_ID',
        ].filter(Boolean).join(', ');
        const err = new Error(`伺服器尚未設定環境變數：${missing}`);
        err.status = 500;
        throw err;
    }
    return { token, dbId };
}

// 若有設定 APP_PIN，檢查請求帶的 PIN 是否正確。
export function checkPin(req) {
    const pin = process.env.APP_PIN;
    if (!pin) return; // 未啟用
    const provided = req.headers['x-app-pin'] || (req.body && req.body.pin);
    if (provided !== pin) {
        const err = new Error('通行碼 (PIN) 錯誤');
        err.status = 401;
        throw err;
    }
}

// 呼叫 Notion API 的小包裝。
export async function notionFetch(path, token, options = {}) {
    const res = await fetch(`https://api.notion.com/v1${path}`, {
        ...options,
        headers: {
            'Authorization': `Bearer ${token}`,
            'Notion-Version': NOTION_VERSION,
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const err = new Error(data.message || 'Notion API 錯誤');
        err.status = res.status;
        err.detail = data;
        throw err;
    }
    return data;
}

// 設定常見的 CORS 標頭（讓 iOS 捷徑也能呼叫同一個 API）。
export function setCors(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-App-Pin');
}
