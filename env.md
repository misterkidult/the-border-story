---
# Vercel 的 --prod 網域在這個專案是哪一層：stage／production／none（沒用 Vercel）
# prod-deploy-guard.py 讀這一行決定放不放行，拼錯＝照舊擋下要確認
vercel_prod: none
---

# the-border-story（國界的故事）環境

> 規則本體在全域 CLAUDE.md「部署」節，這份只記**這個專案**的三層各在哪。
> 填不出的欄位寫「待補」並問 Kidult，不猜。範本：`~/Documents/ClaudeOS/Meta/1-system/env-template.md`

## 三層

|  | Development | Stage | Production |
|---|---|---|---|
| 誰開始看 | 內部 | 客戶 | 使用者 |
| 網址 | 本機 `http://127.0.0.1:8898/world-borders/index.html`（要從 `~/GitHub/kidult-hub` 根目錄起 server，路徑寫死 `/world-borders/`） | 未設（文件只記一個部署目標） | https://kidult-hub.vercel.app/world-borders |
| 部署方式 | `cd ~/GitHub/kidult-hub && python3 -m http.server 8898 --bind 127.0.0.1` | 未設 | 本 repo 沒有自己的部署：`rsync` 到 `~/GitHub/kidult-hub/world-borders/` → 在 kidult-hub commit → `vercel deploy --prod` |
| 資料庫 | 無（章節資料在 `data/*.js`） | 無 | 無 |
| env 來源 | 無 | 無 | 無 |
| 後台／CMS | 無 | 無 | 無 |

## AI 權限（固定，不逐案改）

```
Development  全部自行：build、部署、驗、迭代、讀寫開發資料庫
Stage        可以自行推上去；網址交給客戶（寄信、LINE、貼進回覆）要 Kidult 把關
Production   只准 promote Stage 驗過的那一份，要 Kidult 確認；正式資料庫寫入、正式 env、正式後台設定同一關
```

這個專案有例外才寫在這裡（例：客戶自己管 Production 主機，AI 完全不碰）：

- 實際部署發生在 `kidult-hub`，全域 CLAUDE.md「部署」節把 kidult-hub 列為內部 hub、`--prod` 可自行上（免問）。
- 在本 repo 直接跑 `vercel deploy` 不會更新線上版（本 repo 沒有 link 任何 Vercel 專案）。

## 升 Production 的路徑

沒有 Stage，也沒有 promote：改完 → `rsync -a --delete --exclude .git --exclude CLAUDE.md --exclude env.md ~/GitHub/the-border-story/ ~/GitHub/kidult-hub/world-borders/` → 在 kidult-hub 部署。

## 資料來源

- 網址、部署方式、本機預覽：本 repo `CLAUDE.md`「這個 repo 沒有自己的部署」「本機預覽」兩節。
- Production 網址：2026-09-30 `curl` 回 200。
- 資料庫「無」：`CLAUDE.md`「修改入口」表，資料全在 `data/chapters.js`、`data/names-zh.js`。
- kidult-hub 免問：全域 CLAUDE.md「部署」節「例外：內部 hub 免問」。
- kidult-hub 是否走 prebuilt：CLAUDE.md 寫的是 `vercel deploy --prod --yes`；ClaudeOS 記憶索引記 kidult-hub「直傳不 build」（推測兩者一致，未實跑驗證）。
- vercel_prod＝none（2026-09-30 定）：本 repo 沒有自己的部署，正式站由另一個 Vercel 專案（kidult-hub）承載。
- 本檔不公開：rsync 加了 `--exclude env.md`，kidult-hub 的 `.vercelignore` 也排除 `env.md`（2026-09-30 兩道都加上，kidult-hub `/env.md` 實測 404）。

## 更新紀錄

- 2026-09-30 建立
