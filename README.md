# 迷宮闖關遊戲 Maze Game

這是一個使用 Vite + React + TypeScript 打造的前端迷宮小遊戲。

玩家會在格子地圖中移動角色，避開牆壁、到達終點，並挑戰每關的最佳時間與最少步數。

## 專案介紹

本專案實作 3 關關卡，支援下列核心流程：

- 迷宮地圖顯示（CSS Grid）
- 鍵盤與螢幕按鈕移動
- 計時與步數統計
- 過關判斷與關卡切換
- 每關最佳紀錄儲存

## 遊戲特色

- 迷宮以 `#` 代表牆壁、`.` 代表道路
- 可使用方向鍵、WASD，或手機螢幕下方四向按鈕操作
- 牆壁與道路視覺清楚
- 過關後可進入下一關
- 最後一關過關後可重頭開始全部關卡
- 每一關保存「最佳時間」與「最少步數」
- 有基本動畫：玩家跳動、過關訊息彈出、按鈕互動

## 操作方式

- 電腦：方向鍵或 `W A S D`
- 手機：下方方向鍵（上 / 下 / 左 / 右）
- 重新開始：重置目前關卡起點與時間
- 下一關：完成關卡後才可使用

## 使用技術

- Vite
- React
- TypeScript
- CSS
- localStorage（瀏覽器本地儲存）

## 專案結構

```txt
maze-game/
├─ index.html
├─ package.json
├─ tsconfig.json
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ App.css
│  └─ index.css
├─ public/
│  ├─ favicon.svg
│  └─ icons.svg
└─ README.md
```

## 本機安裝方式

```bash
cd C:/My GitHub/maze-game
npm install
```

## 開發模式執行方式

```bash
npm run dev
```

啟動後可在瀏覽器開啟預設網址（通常是 `http://localhost:5173`）。

## 建置方式

```bash
npm run build
```

## Vercel 部署設定

- Framework Preset: **Vite**
- Install Command: **npm install**
- Build Command: **npm run build**
- Output Directory: **dist**

## 未來可擴充功能

- 關卡編輯器（可視覺化新增關卡）
- 計時排行榜（跨裝置、跨瀏覽器同步）
- 題庫模式：隨機關卡生成
- 提供提示功能或道具
- 增加音效與背景音樂