# 步驟二（捷徑版）：用 iOS「捷徑」直接寫入 Notion

**零成本、零伺服器、金鑰只存在你手機裡。** 設定好後，點一下圖示或對 Siri 說「記帳」就能記。

> 前置作業：先完成 [`NOTION_SETUP.md`](./NOTION_SETUP.md)，準備好 `NOTION_TOKEN` 和 `NOTION_DATABASE_ID`。

---

## 捷徑要做的事（原理）

捷徑會：
1. 問你「金額、分類、付款方式、備註」
2. 組成一段 JSON
3. 用 **取得 URL 內容（Get Contents of URL）** 對 Notion API 發送 `POST`
4. 跳出「✓ 已記錄」

---

## 逐步建立

打開 **捷徑 App → 右上角「+」** 新增捷徑，依序加入以下動作：

### 1) 詢問金額
- 搜尋動作 **要求輸入（Ask for Input）**
- 提示：`金額`，輸入類型選 **數字**
- （建立後它會產生變數「提供的輸入」，下面叫它 **金額**）

### 2) 從選單選分類
- 加入 **從選單中選取（Choose from Menu）**
- 選項輸入：`餐飲`、`交通`、`購物`、`娛樂`、`居住`、`醫療`、`其他`
- 在**每一個**選單分支裡，加入 **文字（Text）** 動作，內容就是該分類名稱
  （例如「餐飲」分支裡放一個 Text = `餐飲`）
- 在選單**結束之後**，加入 **設定變數（Set Variable）**，變數名 `分類`，值＝上一個 Text
  （小技巧：也可以改用「要求輸入→文字」更簡單，但選單比較快）

> 想更省事：把第 2 步整個換成一個 **要求輸入（文字）**，提示「分類」即可。

### 3) 選付款方式（同上，可選做）
- 再一個 **從選單中選取**：`現金`、`信用卡`、`行動支付`、`銀行轉帳`
- 結束後 **設定變數** `付款方式`

### 4) 備註（可選）
- **要求輸入（文字）**，提示「備註（可留空）」
- **設定變數** `備註`

### 5) 取得今天日期
- 加入 **日期（Date）** → 目前日期
- 加入 **格式化日期（Format Date）**，自訂格式設為 `yyyy-MM-dd`
- **設定變數** `日期`

### 6) 組 JSON 文字
- 加入 **文字（Text）**，貼上以下內容，並把對應位置換成上面建立的**變數**
  （在文字裡按一下 → 選「插入變數」）：

```json
{
  "parent": { "database_id": "你的_DATABASE_ID" },
  "properties": {
    "名稱": { "title": [ { "text": { "content": "［這裡插入 備註 變數，留空可填分類］" } } ] },
    "金額": { "number": ［這裡插入 金額 變數］ },
    "類型": { "select": { "name": "支出" } },
    "分類": { "select": { "name": "［插入 分類 變數］" } },
    "日期": { "date": { "start": "［插入 日期 變數］" } },
    "付款方式": { "select": { "name": "［插入 付款方式 變數］" } },
    "備註": { "rich_text": [ { "text": { "content": "［插入 備註 變數］" } } ] }
  }
}
```

> ⚠️ `"金額"` 後面是數字，**不要**加引號。其他都是文字，要保留引號。
> 把 `你的_DATABASE_ID` 換成你的 32 碼 ID。

### 7) 發送到 Notion
- 加入 **取得 URL 內容（Get Contents of URL）**
- URL：`https://api.notion.com/v1/pages`
- 展開選項：
  - **方法（Method）**：`POST`
  - **標頭（Headers）** 新增三個：
    | 鍵 | 值 |
    |----|----|
    | `Authorization` | `Bearer 你的_NOTION_TOKEN` |
    | `Notion-Version` | `2022-06-28` |
    | `Content-Type` | `application/json` |
  - **請求本文（Request Body）**：選 **檔案（File）**，內容選第 6 步的 **文字**

### 8) 顯示結果
- 加入 **顯示通知（Show Notification）**：`✓ 已記錄到 Notion`

---

## 完成後

- **改名 + 圖示**：捷徑設定裡可改名字「記帳」、換顏色與圖示。
- **加到主畫面**：捷徑詳情 → 分享 → 加入主畫面，桌面就有一個記帳圖示。
- **Siri**：直接說「嘿 Siri，記帳」就會啟動。
- **鎖定畫面 / 控制中心**：iOS 16+ 可把捷徑加到鎖定畫面小工具，一點就記。

---

## 進階：透過 PWA 的 API（隱藏金鑰）

如果你**兩個都做了**，可以讓捷徑改打你部署好的網頁 API，這樣金鑰只放在 Vercel、捷徑裡不必存 Token：

- URL 改成：`https://你的網址.vercel.app/api/add-expense`
- 標頭只需要：`Content-Type: application/json`（有設 PIN 的話再加 `X-App-Pin: 你的PIN`）
- 請求本文（JSON）改成簡化版：
  ```json
  { "amount": ［金額變數］, "type": "支出", "category": "［分類變數］",
    "payment": "［付款方式變數］", "note": "［備註變數］" }
  ```
  日期不傳會自動用今天。

---

## 疑難排解

| 狀況 | 解法 |
|------|------|
| `object_not_found` | 資料庫沒 Connect 給 Integration（見 NOTION_SETUP 步驟 3）。|
| `validation_error … is not a property that exists` | 欄位名稱拼錯，要和資料庫完全一致。|
| `body failed validation … number` | 金額欄位被加了引號，移除即可。|
| `unauthorized` | `Authorization` 標頭少了 `Bearer ` 或 Token 貼錯。|
