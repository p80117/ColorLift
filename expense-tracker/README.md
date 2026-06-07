# 📱 Notion 記帳 (iPhone Expense Tracker)

在 iPhone 上快速記帳，資料同步到你自己的 **Notion 資料庫**。
**不需要 Mac、不需要上架 App Store、可以完全免費。**

本專案提供兩種用法，可以擇一或兩者並用：

| 方案 | 適合 | 成本 | 體驗 |
|------|------|------|------|
| 🌐 **網頁 App (PWA)** | 想要漂亮的記帳介面、即時統計 | 免費（Vercel）| 自訂介面、數字鍵盤、本月統計、最近記錄 |
| ⚡ **iOS 捷徑** | 想要最輕量、Siri 語音、零伺服器 | 全免費 | 點圖示或喊 Siri 跳出輸入框 |

> 兩者共用同一個 Notion 資料庫，記到哪邊都看得到。

---

## 🚀 快速開始（3 步）

1. **建立 Notion 資料庫與金鑰** → [`docs/NOTION_SETUP.md`](./docs/NOTION_SETUP.md)
2. 選一條路：
   - 網頁 App → [`docs/DEPLOY.md`](./docs/DEPLOY.md)（部署到 Vercel）
   - iOS 捷徑 → [`docs/SHORTCUTS.md`](./docs/SHORTCUTS.md)
3. 在 iPhone「加到主畫面」，開始記帳 🎉

---

## ✨ 功能

- 收入 / 支出切換
- 金額（自訂數字鍵盤，支援小數）
- 分類（emoji chips，收入/支出各一組）
- 日期（預設今天）
- 付款方式 / 帳戶
- 備註
- 本月支出 / 收入 / 結餘統計
- 最近 10 筆記錄
- 可加到 iPhone 主畫面、離線可開
- 選用 PIN 通行碼保護

想改分類或付款方式？編輯 [`public/config.js`](./public/config.js) 即可，馬上生效。

---

## 🗂 專案結構

```
expense-tracker/
├─ public/                  # 網頁 App 前端（純 HTML/CSS/JS，無需編譯）
│  ├─ index.html
│  ├─ style.css
│  ├─ app.js
│  ├─ config.js             # 分類、付款方式設定（自由修改）
│  ├─ manifest.webmanifest  # PWA 設定
│  ├─ sw.js                 # Service Worker（離線/加到主畫面）
│  └─ icon-*.png            # App 圖示
├─ api/                     # Vercel serverless 函式
│  ├─ add-expense.js        # 新增一筆 → 寫入 Notion
│  └─ summary.js            # 本月統計 + 最近記錄
├─ lib/
│  └─ notion.js             # Notion API 共用工具、欄位對應
├─ docs/
│  ├─ NOTION_SETUP.md       # ① 建立資料庫與金鑰
│  ├─ DEPLOY.md             # ② 網頁版：部署到 Vercel
│  └─ SHORTCUTS.md          # ② 捷徑版：iOS 捷徑教學
├─ .env.example             # 環境變數範本
├─ vercel.json
└─ package.json
```

---

## 🔐 隱私

- 你的 Notion 金鑰只存在 Vercel 環境變數（網頁版）或你的 iPhone（捷徑版），不會進入版本控制。
- 資料寫進你自己的 Notion，沒有任何第三方伺服器經手。
- 建議設定 `APP_PIN`，避免別人拿到網址亂記帳。

---

## ❓ 為什麼不做原生 iOS App？

做原生 App 需要 Mac + Xcode 編譯，且要把 App 裝進自己手機還需要 Apple 簽名（免費版 7 天到期、或 US$99/年開發者帳號）。對「自己用的記帳工具」來說太麻煩。
PWA 與捷徑都**不用編譯、不用上架、可加到主畫面**，是沒有 Mac 時最務實的選擇。
