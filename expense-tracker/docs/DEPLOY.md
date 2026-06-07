# 步驟二（網頁 App）：免費部署到 Vercel

完成後你會得到一個網址（例如 `https://my-expense.vercel.app`），
在 iPhone 上「加到主畫面」就像一個 App。**完全免費，不用買網域、不用伺服器費用。**

> 前置作業：先完成 [`NOTION_SETUP.md`](./NOTION_SETUP.md)，準備好 `NOTION_TOKEN` 和 `NOTION_DATABASE_ID`。

---

## 方法 A：用網頁介面部署（推薦，不用裝任何東西）

1. 把這個專案推到你自己的 GitHub repo（這個分支已經有完整程式碼）。
2. 前往 **https://vercel.com**，用 GitHub 登入（免費）。
3. **Add New… → Project**，選擇你的 repo。
4. **重點設定 Root Directory**：點 **Edit**，選擇 **`expense-tracker`** 資料夾。
   （因為程式放在子資料夾裡，不設定會找不到。）
5. 展開 **Environment Variables**，新增：

   | Name | Value |
   |------|-------|
   | `NOTION_TOKEN` | 你的 `ntn_...` 金鑰 |
   | `NOTION_DATABASE_ID` | 你的 32 碼 ID |
   | `APP_PIN` | 自己設一組數字密碼（建議，防止別人亂記帳）|

6. 按 **Deploy**，等約 1 分鐘。完成後點開網址即可使用。

> 之後每次 `git push`，Vercel 會自動重新部署。

---

## 方法 B：用指令部署

```bash
cd expense-tracker
npm i -g vercel
vercel            # 第一次會問設定，Root 就是目前資料夾
vercel env add NOTION_TOKEN
vercel env add NOTION_DATABASE_ID
vercel env add APP_PIN
vercel --prod
```

---

## 在 iPhone 上「加到主畫面」

1. 用 **Safari** 打開你的 Vercel 網址。
2. 點下方 **分享** 按鈕（方框加箭頭）。
3. 選 **加入主畫面**。
4. 桌面就會出現「記帳」圖示，點開像 App 一樣全螢幕使用。

> 第一次會請你輸入 PIN（如果你有設 `APP_PIN`），輸入後會記住。

---

## 本機測試（選用）

```bash
cd expense-tracker
cp .env.example .env   # 填入你的金鑰
npm i -g vercel
vercel dev             # 打開 http://localhost:3000
```

---

## 疑難排解

| 狀況 | 原因 / 解法 |
|------|------------|
| `伺服器尚未設定環境變數` | Vercel 環境變數沒設或沒重新部署。設定後到 Deployments 按 **Redeploy**。|
| `Could not find database` | 忘了把資料庫 **Connect** 給 Integration（見 NOTION_SETUP 步驟 3）。|
| `通行碼 (PIN) 錯誤` | 網頁輸入的 PIN 和 `APP_PIN` 不符。清除 Safari 網站資料或重新輸入。|
| 找不到 API（404）| Root Directory 沒設成 `expense-tracker`。|
| 圖示沒更新 | iOS 會快取，移除主畫面圖示再重新加入。|
