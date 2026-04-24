# 房仲開發信產生器

AI 幫你寫專業又親切的房仲開發信，讓開發屋主更有效率。

## 功能特色

- 🤖 **AI 自動寫信** - 只要輸入房屋資訊，AI 幫你生成專業開發信
- 📝 **謄本辨識** - 支援上傳謄本圖片，自動辨識文字內容
- 🔗 **網頁爬取** - 輸入同業廣告網址，自動擷取市場資訊
- 📋 **一鍵複製** - 快速複製生成的開發信，直接發送給屋主

## 使用方式

1. 輸入**房屋地址**
2. 上傳**謄本圖片**或貼上謄本文字
3. 輸入**同業廣告網址**，點擊「抓取」
4. 點擊「**產生開發信**」
5. 複製生成的開發信，發送給屋主

## 技術架構

- **前端**: Next.js 14 + TypeScript + Tailwind CSS + shadcn/ui
- **AI**: Claude API (Anthropic)
- **部署**: Vercel

## 本地開發

```bash
# 安裝依賴
npm install

# 設定環境變數
cp .env.local.example .env.local
# 編輯 .env.local，加入你的 ANTHROPIC_API_KEY

# 啟動開發伺服器
npm run dev
```

## 部署到 Vercel

1. 將程式碼推送到 GitHub
2. 在 Vercel 建立新專案，連結 GitHub Repository
3. 設定環境變數 `ANTHROPIC_API_KEY`
4. 部署完成！

## 注意事項

- 需要 Anthropic API Key 才能使用
- 圖片辨識支援 JPG、PNG 格式，最大 5MB
- 網頁爬取功能可能無法處理所有網站（部分網站有反爬蟲機制）
