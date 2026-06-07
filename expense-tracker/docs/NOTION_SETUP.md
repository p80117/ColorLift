# 步驟一：建立 Notion 資料庫與金鑰

這一步是「網頁版」和「捷徑版」**共用**的基礎，請先完成。全程免費，約 5 分鐘。

---

## 1. 建立記帳資料庫

1. 打開 Notion，新增一個頁面。
2. 輸入 `/database`，選擇 **Table - Inline**（表格）。
3. 把資料庫欄位設定成下面這 **7 個**（名稱要完全一致，包含中文）：

| 欄位名稱 | Notion 類型 | 說明 |
|----------|-------------|------|
| `名稱` | Title（標題） | 每筆記帳的標題，系統會自動填 |
| `金額` | Number（數字）| 建議格式選「Number」或「新台幣」 |
| `類型` | Select（選取）| 兩個選項：`支出`、`收入` |
| `分類` | Select（選取）| 餐飲、交通…（之後寫入時會自動建立）|
| `日期` | Date（日期）| 這筆花費的日期 |
| `付款方式` | Select（選取）| 現金、信用卡…（自動建立）|
| `備註` | Text（文字）| 自由文字 |

> 💡 **重要**：新表格預設第一欄是 `Name`（Title 類型），把它改名成 `名稱` 即可，不用刪掉。
>
> 💡 `分類`、`付款方式`、`類型` 的選項**不用先建好**——第一次寫入新名稱時，Notion 會自動幫你建立選項。

> 🔧 想用英文欄位名稱？可以，但要在 Vercel 環境變數覆寫，例如 `PROP_AMOUNT=Amount`、`PROP_DATE=Date`…（對應 `lib/notion.js` 裡的 `PROPS`）。

---

## 2. 建立 Integration（取得金鑰）

1. 前往 **https://www.notion.so/my-integrations**
2. 點 **+ New integration**
3. 取個名字（例如 `記帳`），Type 選 **Internal**，建立。
4. 在 **Configuration** 頁，複製 **Internal Integration Secret**
   （開頭是 `ntn_` 或 `secret_`）。這就是你的 **`NOTION_TOKEN`**，先存起來。

---

## 3. 把資料庫分享給 Integration（最常漏掉這步！）

Integration 預設看不到你的頁面，必須手動授權：

1. 回到你的記帳資料庫頁面。
2. 點右上角 **`•••`**（更多）→ 最下面的 **Connections / 連結** → **Connect to**。
3. 選擇剛剛建立的 Integration（`記帳`）。

> ⚠️ 沒做這步，寫入時會出現 `Could not find database` 或 `object_not_found` 錯誤。

---

## 4. 取得資料庫 ID

1. 打開資料庫頁面，複製瀏覽器網址。
2. 網址長這樣：
   ```
   https://www.notion.so/myworkspace/8a1b2c3d4e5f6071829304a5b6c7d8e9?v=...
                                     └──────────── 這 32 碼就是 ID ────────────┘
   ```
3. 中間那段 **32 碼**（`?v=` 之前）就是 **`NOTION_DATABASE_ID`**。

> 如果你的資料庫是「整頁資料庫」(Full page)，ID 一樣在網址裡 `?v=` 前那段。

---

## ✅ 完成！你現在手上有兩樣東西：

- `NOTION_TOKEN`：`ntn_xxx...`
- `NOTION_DATABASE_ID`：32 碼

接著選一條路（或兩條都走）：

- 👉 **網頁 App**：看 [`DEPLOY.md`](./DEPLOY.md)
- 👉 **iOS 捷徑**：看 [`SHORTCUTS.md`](./SHORTCUTS.md)
