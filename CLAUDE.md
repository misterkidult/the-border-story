# CLAUDE.md — the-border-story

《國界的故事》互動地球儀。25 章，講二戰後到今天的世界秩序，主線是「地圖上這些線是誰畫的、憑什麼」。

線上：https://kidult-hub.vercel.app/world-borders

---

## ⚠️ 這個 repo 沒有自己的部署

**部署掛在 `kidult-hub` 底下的 `/world-borders/` 路徑**，不是獨立網站。所以：

- 所有 `href` / `src` / `d3.json()` 路徑都寫死 `/world-borders/...`
- 改完這裡的檔案後，要**同步到 `~/GitHub/kidult-hub/world-borders/`** 再從那邊部署
- 直接在這個 repo 跑 `vercel deploy` 不會更新線上版

```bash
# 同步 + 部署
rsync -a --delete --exclude .git --exclude CLAUDE.md --exclude env.md \
  ~/GitHub/the-border-story/ ~/GitHub/kidult-hub/world-borders/
cd ~/GitHub/kidult-hub && git add world-borders && git commit && vercel deploy --prod --yes
```

- 檢查方式：部署後開 https://kidult-hub.vercel.app/world-borders 確認章節數與新內容
- 通過條件：線上版與本 repo 一致。**DoD**

> 若之後要讓它獨立成站，得把 6 處 `/world-borders/` 前綴改掉（index.html 5 處 + app.js 1 處）。

## 本機預覽

```bash
# 因為路徑寫死 /world-borders/，要從 kidult-hub 根目錄起伺服器
cd ~/GitHub/kidult-hub && python3 -m http.server 8898 --bind 127.0.0.1
# 開 http://127.0.0.1:8898/world-borders/index.html
```

從這個 repo 自己起伺服器會 404——不是壞了，是預覽方式錯。

## 修改入口

| 想改什麼 | 動哪個檔 |
|---|---|
| **文案、年份、章節順序、上色國家、航線、背景圖** | `data/chapters.js` |
| 國家中文譯名 | `data/names-zh.js` |
| 顏色、字級、版面 | `index.html` 的 `<style>` |
| 地圖行為（旋轉、hover、縮放、繪製） | `app.js` |

改完跑自我檢查（國名對不上不會報錯，只是不上色）：

```bash
node -e "
eval(require('fs').readFileSync('data/chapters.js','utf8').replace(/^const /gm,'global.'));
eval(require('fs').readFileSync('data/names-zh.js','utf8').replace('const NAMES_ZH','global.NAMES_ZH'));
const valid=new Set(Object.keys(global.NAMES_ZH)); let bad=[],dup=0;
global.CHAPTERS.forEach((c,i)=>{const seen=new Map();c.groups.forEach(g=>g.countries.forEach(n=>{
  if(!valid.has(n))bad.push('ch'+(i+1)+' '+n);
  if(seen.has(n))dup++; seen.set(n,g.label);}));});
console.log('章節',global.CHAPTERS.length,'| 對不到國名',bad.length,'| 重複指派',dup);
bad.forEach(b=>console.log(' ✗',b));
"
```

- 通過條件：對不到國名 0、重複指派 0。**Guardrail**

## 改 JS 要更新版本號

`index.html` 的 script 標籤帶 `?v=YYYYMMDDx`。**改了 app.js 或 data/*.js 就要改版本號**，否則瀏覽器會用快取的舊版——這個坑踩過三次，症狀是「改了沒反應」。

## 內容準則

- **事實要查證過才寫**。23 章的數字敘述做過反向查證（先寫、再對權威來源），5 項修正過。來源列在片尾 credits
- **有爭議的主題只陳述事實，不下結論**（台灣、烏俄戰爭）。給小孩看的，判斷留給旁邊講的大人
- **圖片只收公有領域或 CC 授權**，不收商業新聞社（AP／Getty／Reuters）。CC 授權一律在 `credit` 欄寫明條款
  - 檢查方式：每張新圖的 `credit` 都指得出授權依據
  - 通過條件：零筆來源不明。**Guardrail**

## 已知限制

- 地圖是**今天的國界**（Natural Earth 110m）。蘇聯、東西德、南斯拉夫畫不出來，用「今天對應的國家」近似
- 畫不出爭議的小區塊：克里米亞半島、克什米爾、南海島礁
- 太小的島國不在資料裡：新加坡、模里西斯、維德角、葛摩
- 1919 帝國解體、迦納 1957 獨立典禮查無合格授權圖片，用替代方案
