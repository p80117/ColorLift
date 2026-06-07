// 記帳分類與付款方式設定 —— 想新增/修改項目，直接改這裡即可。
// （Notion 的 Select 欄位會在第一次寫入新名稱時自動建立選項，所以這裡改完馬上能用。）
window.APP_CONFIG = {
    // 支出分類
    expenseCategories: [
        { name: '餐飲', emoji: '🍜' },
        { name: '交通', emoji: '🚇' },
        { name: '購物', emoji: '🛍️' },
        { name: '娛樂', emoji: '🎮' },
        { name: '居住', emoji: '🏠' },
        { name: '醫療', emoji: '💊' },
        { name: '教育', emoji: '📚' },
        { name: '人情', emoji: '🎁' },
        { name: '其他', emoji: '📦' },
    ],
    // 收入分類
    incomeCategories: [
        { name: '薪資', emoji: '💼' },
        { name: '獎金', emoji: '🏆' },
        { name: '投資', emoji: '📈' },
        { name: '兼職', emoji: '🧑‍💻' },
        { name: '其他', emoji: '💰' },
    ],
    // 付款方式 / 帳戶
    payments: ['現金', '信用卡', '行動支付', '銀行轉帳', '悠遊卡'],
};
