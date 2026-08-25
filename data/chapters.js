/* ============================================================
   章節資料 —— 要改文案、改分組、加章節，都只動這個檔
   ------------------------------------------------------------
   每章欄位：
     year    畫面左上的年份標籤
     title   大標（給兒子看的，一句話）
     note    小字提詞（給你講的，不是給他讀的；可留空）
     rotate  地球轉到哪 [經度, 緯度]（東經正、北緯正）
     scale   縮放倍率，1 = 預設
     groups  這一章要上色的國家組，畫上去的順序 = 陣列順序
             { label 圖例文字, color 顏色, countries 國名陣列 }
     ⚠ countries 用的是 world-atlas 的英文名（見 data/names-zh.js 的 key）
   ============================================================ */

// —— 常用組合，避免重複打字 ——

// 一戰的戰敗國（以今天的國界近似；當年是德意志帝國、奧匈帝國、鄂圖曼帝國）
const WW1_LOSERS = ["Germany","Austria","Hungary","Turkey","Bulgaria"];

// 一戰後從三個帝國的廢墟裡冒出來的新國家（今天的國界近似）
const WW1_NEW_STATES = ["Poland","Czechia","Slovakia","Hungary","Austria",
  "Estonia","Latvia","Lithuania","Finland","Serbia","Croatia","Slovenia",
  "Bosnia and Herz.","Montenegro","Macedonia","Iraq","Syria","Jordan","Lebanon","Israel"];

// 1931–1942 日本佔領或控制的範圍（今天的國界近似）
const JAPAN_EXPANSION = ["China","Taiwan","South Korea","North Korea","Mongolia",
  "Vietnam","Laos","Cambodia","Thailand","Myanmar","Malaysia","Indonesia",
  "Philippines","Papua New Guinea"];

// 冷戰結束後陸續加入北約的前東歐／前蘇聯國家（依加入年份分批）
const NATO_EAST_1999 = ["Poland","Czechia","Hungary"];
const NATO_EAST_2004 = ["Estonia","Latvia","Lithuania","Slovakia","Slovenia","Romania","Bulgaria"];
const NATO_EAST_LATER = ["Albania","Croatia","Montenegro","Macedonia","Finland","Sweden"];

// 十九世紀末瓜分非洲的歐洲列強（今天的國界近似）
const COLONIAL_POWERS = ["United Kingdom","France","Portugal","Spain","Belgium","Germany","Italy","Netherlands"];

// 被歐洲列強殖民的非洲（1914 年時幾乎全境，只有兩國例外）
const AFRICA_COLONISED = ["Morocco","Algeria","Tunisia","Libya","Egypt","W. Sahara","Mauritania",
  "Mali","Niger","Chad","Sudan","S. Sudan","Senegal","Gambia","Guinea-Bissau","Guinea","Sierra Leone",
  "Côte d'Ivoire","Ghana","Togo","Benin","Nigeria","Cameroon","Eq. Guinea","Gabon","Congo",
  "Dem. Rep. Congo","Central African Rep.","Uganda","Kenya","Somalia","Djibouti","Eritrea","Rwanda",
  "Burundi","Tanzania","Angola","Zambia","Malawi","Mozambique","Zimbabwe","Botswana","Namibia",
  "South Africa","Lesotho","eSwatini","Madagascar"];

// 1914 年沒被殖民的兩個非洲國家
const AFRICA_FREE = ["Ethiopia","Liberia"];

const SOVIET_15 = ["Russia","Ukraine","Belarus","Moldova","Estonia","Latvia","Lithuania",
  "Georgia","Armenia","Azerbaijan","Kazakhstan","Uzbekistan","Turkmenistan","Kyrgyzstan","Tajikistan"];

const NATO_1949 = ["United States of America","Canada","United Kingdom","France","Italy",
  "Belgium","Netherlands","Luxembourg","Denmark","Norway","Iceland","Portugal"];

// 華約 8 國以「今天的國界」近似：捷克斯洛伐克→捷克+斯洛伐克，東德→德國
const WARSAW_1955 = ["Russia","Ukraine","Belarus","Moldova","Estonia","Latvia","Lithuania",
  "Georgia","Armenia","Azerbaijan","Kazakhstan","Uzbekistan","Turkmenistan","Kyrgyzstan","Tajikistan",
  "Poland","Czechia","Slovakia","Hungary","Romania","Bulgaria","Albania"];

// 1950–1975 脫離殖民統治獨立的非洲國家（現代國界近似）
const AFRICA_INDEP = ["Libya","Sudan","S. Sudan","Morocco","Tunisia","Ghana","Guinea",
  "Cameroon","Togo","Madagascar","Dem. Rep. Congo","Somalia","Benin","Niger","Burkina Faso",
  "Côte d'Ivoire","Chad","Central African Rep.","Congo","Gabon","Senegal","Mali","Nigeria",
  "Mauritania","Sierra Leone","Tanzania","Burundi","Rwanda","Algeria","Uganda","Kenya",
  "Malawi","Zambia","Gambia","Botswana","Lesotho","eSwatini","Eq. Guinea",
  "Guinea-Bissau","Mozambique","Angola"];

/* 分組色：紙色底版本（Design Token 方向 B）
   陸地底色改成 --c-paper-deep #E8E0C2 後，原本為深底調的四個色
   對比不足（黃 1.65、綠 2.43、青 2.87、磚紅 2.56），已壓暗到 ≥3.2:1，
   色相不變。其餘七色原本就過關，維持原值。 */
const COLORS = {
  west:   "#4a7fb5",   // 西方陣營 —— 藍　　　　3.18:1
  east:   "#c05a4e",   // 蘇聯陣營 —— 紅　　　　3.30:1
  neutral:"#9e732a",   // 不結盟／中立 —— 黃　　3.21:1（原 #d4a95f）
  fresh:  "#598561",   // 新獨立國家 —— 綠　　　3.21:1（原 #6a9b72）
  axis:   "#8a6a9b",   // 軸心國 —— 紫　　　　　3.44:1
  split:  "#8f6d84",   // 被切成兩半的國家 —— 紫紅 3.39:1
  loser:  "#7d6a5a",   // 一戰戰敗國 —— 褐　　　3.89:1
  newst:  "#598189",   // 一戰後新誕生的國家 —— 青 3.22:1（原 #5f8a92）
  japan:  "#bb6154",   // 日本擴張範圍 —— 磚紅　3.21:1（原 #c4776b）
  war:    "#b8484a",   // 開戰／被入侵 —— 深紅　3.91:1
  dim:    "#3d4a56"    // 其他 —— 灰　　　　　　6.86:1
};

const CHAPTERS = [
  {
    year: "",
    title: "",
    note: "",
    image: { src: "/world-borders/images/cover-ortelius-1570.jpg", credit: "背景：Ortelius《Typus Orbis Terrarum》1570｜公有領域" },
    rotate: [20, 20], scale: 1,
    borders: "none",
    groups: [],
    cover: {
      kicker: "一顆還沒有線的地球",
      title: "國界的故事",
      sub: "二次世界大戰之後，到現在的世界秩序。\n地圖上這些線是誰畫的、憑什麼？",
      foot: "按 → 或點「下一頁」開始"
    }
  },

  /* ===== 第一部：線是怎麼出現的 ===== */

  {
    year: "很久以前",
    title: "以前的地圖上，沒有這些線",
    note: "先看看這顆地球——陸地就是陸地，沒有任何一條線。古代真的是這樣：你走出村子往外走，不會有一個地方突然告訴你「你出國了」。當時有沒有邊界？有，但那是一片模糊的地帶，不是一條線。長城是一道防守的牆，不是國界；歐洲的領主管的是「哪些人效忠我」，不是「哪一塊地是我的」。地圖上這些精準的線，是後來才畫上去的——這整份地圖要講的，就是這些線怎麼一條一條出現。",
    rotate: [20, 20], scale: 1,
    borders: "none",
    groups: []
  },
  {
    year: "1648",
    title: "第一次有人說：線裡面歸我管",
    note: "歐洲打了三十年宗教戰爭，打累了坐下來簽和約（西發里亞和約）。這份和約談出一個新想法：每一塊地有一個管事的，線裡面的事別人不准插手。這就是「主權國家」的開始。注意這時候線只在歐洲有，而且很粗糙——世界其他地方還是沒有線。",
    rotate: [12, 50], scale: 1.6,
    borders: "soft",
    groups: [
      { label:"開始有「線裡面歸我管」概念的歐洲", color:COLORS.newst,
        countries:["Germany","France","Austria","Netherlands","Belgium","Switzerland","Czechia",
                   "Denmark","Poland","Italy","Spain","Portugal","Sweden","United Kingdom"] }
    ]
  },
  {
    year: "1884–1914",
    title: "歐洲人拿尺，在別人的地上畫線",
    note: "歐洲列強在柏林開了一場會，桌上攤著非洲地圖，用尺把整片非洲分掉——沒有一個非洲人在場。你看非洲地圖上那些筆直的線，就是那時候畫的，因為它們是用尺畫的，不是照山、照河、照住在那裡的族群畫的。1914 年整個非洲只有兩個國家沒被殖民：衣索比亞和賴比瑞亞（賴比瑞亞名義獨立，但跟美國關係很深）。⚠ 記住這些線，後面第 10 章它們會再出現一次。",
    image: { src: "/world-borders/images/berlin-conference-1885.jpg", credit: "背景：柏林會議諷刺畫《L'illustration》1885｜公有領域" },
    rotate: [18, 3], scale: 1.35,
    groups: [
      { label:"被殖民的非洲", color:COLORS.loser, countries:AFRICA_COLONISED },
      { label:"沒被殖民的兩國", color:COLORS.fresh, countries:AFRICA_FREE },
      { label:"畫線的歐洲列強", color:COLORS.west, countries:COLONIAL_POWERS }
    ]
  },

  /* ===== 第二部：線被打爛，重畫 ===== */

  {
    year: "1918",
    title: "一場大戰，把歐洲的線全部打亂",
    note: "第一次世界大戰打了四年，德國那邊輸掉。褐色是輸的國家——當年它們比現在大很多：德意志帝國、奧匈帝國、鄂圖曼帝國。打完，這三個帝國全部被拆掉。戰勝國開了一場會（凡爾賽和約），要德國賠一大筆錢、還不准有軍隊。問他：如果你打輸一場架，被罰到什麼都沒有，你心裡會怎麼想？",
    rotate: [15, 47], scale: 1.5,
    groups: [
      { label:"一戰的戰敗國（今天的國界）", color:COLORS.loser, countries:WW1_LOSERS },
      { label:"戰勝國", color:COLORS.west,
        countries:["United Kingdom","France","Italy","United States of America","Belgium","Serbia"] }
    ]
  },
  {
    year: "1919–1938",
    title: "帝國碎掉，一口氣多出十幾條新線",
    note: "三個帝國一垮，中間這片地一下多出十幾個國家——波蘭、捷克斯洛伐克、南斯拉夫、伊拉克、敘利亞這些都是那時候畫出來的。跟非洲一樣：線是幾個大國在會議桌上劃的，沒問過住在那裡的人。有些線把同一個民族切成兩半，有些把互相討厭的人圈在一起——這些後來都出事了。同時德國賠不出錢、經濟垮掉，有一個人站出來說：我們被欺負了，我要把失去的拿回來。他叫希特勒。",
    image: { src: "/world-borders/images/versailles-1919.jpg", credit: "背景：William Orpen《鏡廳簽署和約》1919｜公有領域" },
    rotate: [20, 48], scale: 1.5,
    groups: [
      { label:"一戰後新誕生／重新畫界的國家", color:COLORS.newst, countries:WW1_NEW_STATES },
      { label:"德國（賠款、經濟崩潰、納粹上台）", color:COLORS.loser, countries:["Germany"] }
    ]
  },
  {
    year: "1939–1945",
    title: "有人決定用武力改線",
    note: "希特勒的做法很直接：不承認那些線，直接開坦克過去。先吞奧地利、再吞捷克，1939 年打進波蘭，第二次世界大戰爆發。紫色是發動戰爭的三個國家（德國、義大利、日本），藍色是打贏的那一邊。這次死了六千萬人。問他：你覺得打完之後，大家最想要的是什麼？",
    rotate: [10, 25], scale: 1,
    groups: [
      { label:"軸心國", color:COLORS.axis, countries:["Germany","Italy","Japan"] },
      { label:"同盟國（主要）", color:COLORS.west,
        countries:["United States of America","United Kingdom","France","China","Russia","Canada","Australia","India"] }
    ]
  },
  {
    year: "1931–1941",
    title: "日本為了一條油線，決定偷襲",
    note: "這章要回答一個問題：日本為什麼要打美國？日本是島國，石油幾乎全靠進口，其中最大來源就是美國。1941 年 8 月，美國因為日本一路侵略中國和東南亞，宣布對日本禁運石油——日本存的油按平常用量約可撐兩年，真打起來只夠一年左右。要油，就得南下去搶荷屬東印度（今天的印尼）的油田；但油運回日本要經過美軍控制的菲律賓外海。日本的算盤是：先一口氣打掉美國太平洋艦隊，換取南進的時間。1941 年 12 月 7 日清晨，日本偷襲珍珠港。⚠ 注意這件事的本質——日本要的不是佔領太平洋，是「保住一條航線」。這就是海權。",
    image: { src: "/world-borders/images/pearl-harbor-1941.jpg", credit: "背景：USS Arizona 中彈燃燒 1941.12.7｜NARA・美國海軍" },
    rotate: [130, 15], scale: 1.2,
    groups: [
      { label:"日本本土", color:COLORS.axis, countries:["Japan"] },
      { label:"日本佔領或控制的範圍", color:COLORS.japan, countries:JAPAN_EXPANSION },
      { label:"美國（珍珠港在夏威夷，往東邊轉）", color:COLORS.west, countries:["United States of America"] }
    ],
    routes: [
      // 日本想要的油線：印尼油田 → 經南海 → 日本本土
      { via: [[106,-6],[109,3],[114,12],[122,22],[130,33],[139,35]],
        color:"#e0a33c", width:2.5 },
      // 偷襲路線：日本 → 夏威夷（虛線，代表突襲）
      { via: [[139,35],[170,42],[-170,32],[-158,21]],
        color:"#d9534f", width:2, dashed:true }
    ]
  },
  {
    year: "1941–1945",
    title: "史上規模最大的海戰，打的是補給線",
    note: "太平洋戰爭表面上是搶島，實際上兩邊都在做同一件事：切斷對方的航線。日本要守住從印尼運油回本土的路；美國則派潛艇專門獵殺日本的商船和油輪。結果是——到 1945 年，日本的油輪幾乎被打光，工廠沒油、飛機飛不起來、軍艦開不動，島還在手上但已經沒有意義。這是史上規模最大的海戰，範圍從夏威夷一路到印度洋。問他：如果兩邊都不是為了佔地，那到底在搶什麼？答案是「誰可以過」——這句話記住，最後一章會再出現一次。",
    rotate: [155, 8], scale: 0.82,
    groups: [
      { label:"日本與其控制區（航線被切斷）", color:COLORS.japan,
        countries:["Japan","China","Taiwan","South Korea","North Korea","Vietnam","Laos","Cambodia",
                   "Thailand","Myanmar","Malaysia","Indonesia","Philippines","Papua New Guinea"] },
      { label:"盟軍這邊", color:COLORS.west,
        countries:["United States of America","Australia","New Zealand","India","United Kingdom","Solomon Is.","Fiji"] }
    ],
    routes: [
      // 日本的生命線：印尼油田 → 日本（美軍潛艇就守在這條線上）
      { via: [[106,-6],[109,3],[114,12],[122,22],[130,33],[139,35]],
        color:"#e0a33c", width:2.5 },
      // 美軍潛艇的攔截位置（虛線橫切油線）
      { via: [[112,22],[125,14],[135,8]], color:"#d9534f", width:2, dashed:true },
      { via: [[115,5],[128,-2],[140,-6]], color:"#d9534f", width:2, dashed:true }
    ]
  },
  {
    year: "1945",
    title: "訂一條規矩：線不准用武力改",
    note: "打完之後，大家決定成立聯合國，51 個國家簽字。核心規矩只有一條：不准用武力去改別人的國界。這是人類第一次讓幾乎所有國家坐在同一張桌子。安理會五個常任理事國有否決權——就是打贏的那五個。這條規矩管不管用？後面幾章就是在回答這個問題。",
    image: { src: "/world-borders/images/un-founding-1945.jpg", credit: "背景：舊金山會議代表合影 1945｜UN Photo・公有領域" },
    rotate: [-40, 30], scale: 1,
    groups: [
      { label:"安理會五常", color:COLORS.west,
        countries:["United States of America","United Kingdom","France","Russia","China"] }
    ]
  },
  {
    year: "1947–1949",
    title: "但馬上又多了一條看不見的線",
    note: "藍色跟著美國，紅色跟著蘇聯。分界線正好穿過德國中間——這一塊當年被切成「西德」和「東德」兩個國家，一邊藍一邊紅。今天它又合起來了，所以地圖上只剩一塊，用紫色標出來。這條線叫「鐵幕」，它不是誰畫在紙上的，是兩邊軍隊停在哪就變成哪。",
    image: { src: "/world-borders/images/berlin-wall-1961.jpg", credit: "背景：柏林圍牆邊界 1961.11.20｜NARA・美國政府作品" },
    rotate: [20, 40], scale: 1.35,
    groups: [
      { label:"美國這邊", color:COLORS.west, countries:NATO_1949 },
      { label:"蘇聯這邊", color:COLORS.east, countries:WARSAW_1955 },
      { label:"德國（當年切成東西兩半）", color:COLORS.split, countries:["Germany"] }
    ]
  },
  {
    year: "1949 / 1955",
    title: "兩邊各自結盟守線",
    note: "北約（藍）：打我一個等於打我們全部。華沙公約（紅）：蘇聯這邊也組一個。兩邊都有核彈，所以誰都不敢先動手——這叫「冷戰」，冷的意思是沒真的打起來。這四十年間，歐洲的線幾乎沒有動過。",
    image: { src: "/world-borders/images/nato-1949.jpg", credit: "背景：杜魯門簽署北大西洋公約 1949｜NARA・美國政府作品" },
    rotate: [15, 45], scale: 1.5,
    groups: [
      { label:"北約 1949（12 國）", color:COLORS.west, countries:NATO_1949 },
      { label:"華沙公約 1955", color:COLORS.east, countries:WARSAW_1955 },
      { label:"德國（西德在藍隊、東德在紅隊）", color:COLORS.split, countries:["Germany"] }
    ]
  },

  /* ===== 第四部：殖民地的線變成國界 ===== */

  {
    year: "1950–1975",
    title: "殖民地獨立了，但線沒有重畫",
    note: "二十五年內，非洲四十幾個國家獨立。但這裡有一件關鍵的事：他們獨立的時候，用的是歐洲人當年拿尺畫的那些線——因為如果每個新國家都要重畫，會先打起來。所以那些筆直的、不管族群的線，就這樣變成了今天的國界。今天非洲很多衝突，源頭可以追回第 3 章那場柏林會議。回去看一下第 3 章，線的形狀是一樣的。",
    image: { src: "/world-borders/images/kenya-independence-1963.jpg", credit: "背景：肯亞獨立慶祝 1963｜《人民畫報》・公有領域" },
    rotate: [20, 5], scale: 1.4,
    groups: [
      { label:"這段期間獨立的國家", color:COLORS.fresh, countries:AFRICA_INDEP }
    ]
  },
  {
    year: "1955–1961",
    title: "有人說：我兩邊都不站",
    note: "印度、印尼、埃及、南斯拉夫帶頭，說我們不加入任何一邊。這群國家後來被叫做「第三世界」——不是說比較差，是說第三群人。他們大多是剛獨立、剛拿到自己那條線的國家。",
    image: { src: "/world-borders/images/bandung-1955.jpg", credit: "背景：萬隆會議開幕 1955｜Bandung Bulletin・公有領域" },
    rotate: [50, 15], scale: 1.2,
    groups: [
      { label:"美國這邊", color:COLORS.west, countries:NATO_1949 },
      { label:"蘇聯這邊", color:COLORS.east, countries:WARSAW_1955 },
      { label:"不結盟（發起國）", color:COLORS.neutral,
        countries:["India","Indonesia","Egypt","Serbia","Ghana"] },
      { label:"德國（仍分裂中）", color:COLORS.split, countries:["Germany"] }
    ]
  },
  {
    year: "1962",
    title: "差一點就真的打起來",
    note: "蘇聯把飛彈放到古巴，離美國佛州只有約 145 公里（美國人習慣說「90 英里」）。全世界屏住呼吸十三天，最後雙方各退一步。從那之後兩邊裝了直通電話，怕誤會。這是冷戰最接近失控的一次——如果那天打起來，今天地圖上的線會長什麼樣沒人知道。",
    image: { src: "/world-borders/images/cuba-u2-1962.jpg", credit: "背景：U-2 偵察照 1962.10.14｜美國空軍" },
    rotate: [-75, 22], scale: 1.6,
    groups: [
      { label:"美國", color:COLORS.west, countries:["United States of America"] },
      { label:"古巴（蘇聯飛彈放這）", color:COLORS.east, countries:["Cuba"] },
      { label:"蘇聯", color:COLORS.east, countries:SOVIET_15 }
    ]
  },

  /* ===== 第五部：內部的線變成國界 ===== */

  {
    year: "1989–1991",
    title: "紅色那一大塊，裡面其實有線",
    note: "這一頁先看整片紅：對外面來說，蘇聯就是一個國家、一條國界。但它內部其實分成 15 個「加盟共和國」，各有各的線——只是那些線在當時不算國界，比較像我們的縣市界。柏林圍牆 1989 年倒，蘇聯 1991 年解散。按下一頁看那些內部的線發生什麼事。",
    image: { src: "/world-borders/images/berlin-wall-fall-1989.jpg", credit: "背景：波茨坦廣場圍牆開口 1989.11.14｜美國國防部" },
    rotate: [70, 55], scale: 1.15,
    groups: [
      { label:"蘇聯（1991 年前是「一個國家」）", color:COLORS.east, countries:SOVIET_15 }
    ],
    mergeGroups: ["蘇聯（1991 年前是「一個國家」）"]
  },
  {
    year: "1991",
    title: "內部的線，一夜之間變成國界",
    note: "同一塊地，原本的 15 個加盟共和國各自成為獨立國家，現在有 15 條真正的國界。讓他自己數數看。這是很重要的一課：這些線本來只是行政區的線，蘇聯一解散，它們直接升級成國界——沒有重畫、沒有公投決定要畫哪裡。俄羅斯和烏克蘭之間那條線，就是這樣來的。記住這件事，最後三章會用到。",
    image: { src: "/world-borders/images/cis-1991.jpg", credit: "背景：獨立國協簽署 1991｜RIA Novosti #140800・CC BY-SA 3.0" },
    rotate: [70, 55], scale: 1.15,
    groups: [
      { label:"原蘇聯的 15 國", color:COLORS.fresh, countries:SOVIET_15 }
    ],
    showBorders: "highlight"
  },

  /* ===== 第六部：今天還在爭的線 ===== */

  {
    year: "1991–2013",
    title: "線的兩邊，鄰居各自選邊",
    note: "蘇聯一解散，旁邊這些國家自己決定要靠誰。波蘭、捷克、匈牙利 1999 年加入北約，波羅的海三小國 2004 年跟進——藍色一路長到俄羅斯家門口。俄羅斯的說法是：你們答應過不東擴。北約的說法是：這些國家自己要加入的，我們不能拒絕。烏克蘭夾在中間一直沒決定，國內一半人想往西、一半人想往東。",
    rotate: [30, 52], scale: 1.55,
    groups: [
      { label:"冷戰時就在北約", color:COLORS.west, countries:NATO_1949 },
      { label:"1999 年加入", color:COLORS.newst, countries:NATO_EAST_1999 },
      { label:"2004 年加入", color:COLORS.fresh, countries:NATO_EAST_2004 },
      { label:"烏克蘭（還沒決定）", color:COLORS.neutral, countries:["Ukraine"] },
      { label:"俄羅斯", color:COLORS.east, countries:["Russia"] }
    ]
  },
  {
    year: "2014",
    title: "第一次有人動手改線——為了一個港",
    note: "先看那條黃線：黑海的船要出去只有一條路——穿過土耳其中間那道窄縫（博斯普魯斯海峽，最窄的地方只有約 700 公尺）才能到地中海。黑海是內海，這是它唯一的門。克里米亞半島上有個港叫塞瓦斯托波爾，是俄羅斯黑海艦隊的母港；蘇聯解體後這個港落在烏克蘭境內，俄羅斯只能用租的。2014 年烏克蘭人民趕走親俄總統後，俄羅斯出兵佔領克里米亞、宣布併入——大部分國家不承認。這是 1945 年那條規矩訂下來後，歐洲第一次有國家用武力改別人的線。⚠ 地圖太小畫不出半島，紅點是大概位置。",    rotate: [35, 45], scale: 1.9,
    groups: [
      { label:"俄羅斯", color:COLORS.east, countries:["Russia"] },
      { label:"烏克蘭（克里米亞被佔、東部開打）", color:COLORS.war, countries:["Ukraine"] },
      { label:"土耳其（黑海的門在它手上）", color:COLORS.neutral, countries:["Turkey"] },
      { label:"北約成員", color:COLORS.west,
        countries:NATO_1949.concat(NATO_EAST_1999, NATO_EAST_2004) }
    ],
    routes: [
      // 黑海 → 博斯普魯斯 → 地中海：黑海船隻唯一的出路
      { via: [[33,45],[31,44],[29,41],[29,40.2],[26,40],[24,38],[20,36]],
        color:"#e0a33c", width:2.6 },
      // 博斯普魯斯海峽：那道門
      { via: [[28.5,41.5],[29.5,40.5]], color:"#d9534f", width:4 },
      // 塞瓦斯托波爾（克里米亞的母港）位置標記
      { via: [[33.5,44.6],[33.6,44.5]], color:"#d9534f", width:5 }
    ]
  },
  {
    year: "2022–",
    title: "全面開打，到今天還沒結束",
    note: "2022 年 2 月 24 日，俄羅斯從北、東、南三個方向大舉進攻烏克蘭。基輔沒被攻下，戰爭變成長期消耗。海上發生了兩件事：一、土耳其在開戰三天後援引 1936 年的蒙特勒公約，關閉海峽不讓交戰國的軍艦通過——一個國家真的把門關上了。二、俄羅斯封鎖黑海，烏克蘭的糧食運不出去；戰前烏克蘭的農產品出口有九成以上靠黑海港口運出，敖德薩是主要糧食港。結果 2022 年全球糧價大漲，最先餓到的是非洲和中東——他們離戰場幾千公里，卻因為一道門被關上而買不起麵包。聯合國大會以 141 票通過決議（ES-11/1）要求俄羅斯撤軍。芬蘭和瑞典因此放棄中立加入北約。",
    image: { src: "/world-borders/images/ukraine-2022.jpg", credit: "背景：澤倫斯基視訊演說 2022｜烏克蘭政府 president.gov.ua・CC BY 4.0" },
    rotate: [30, 52], scale: 1.6,
    groups: [
      { label:"俄羅斯", color:COLORS.east, countries:["Russia"] },
      { label:"白俄羅斯（俄軍借道）", color:COLORS.loser, countries:["Belarus"] },
      { label:"烏克蘭（全面戰場）", color:COLORS.war, countries:["Ukraine"] },
      { label:"北約成員", color:COLORS.west,
        countries:NATO_1949.concat(NATO_EAST_1999, NATO_EAST_2004, ["Albania","Croatia","Montenegro","Macedonia","Greece","Turkey","Germany","Spain"]) },
      { label:"因這場戰爭加入北約", color:COLORS.newst, countries:["Finland","Sweden"] }
    ]
  },
  {
    year: "今天",
    title: "所以，這些線是誰畫的？",
    note: "回頭看整條線：一開始世界上沒有線；歐洲人先在自己家畫，再拿尺去別人的地上畫；打了兩場大戰重畫了好幾次；1945 年訂下「不准用武力改線」的規矩；殖民地獨立時沿用了殖民者畫的線；蘇聯解散時內部的線直接變成國界；今天還有人在用武力挑戰這條規矩。最後問他一個沒有標準答案的問題：這些線是誰畫的、憑什麼？如果一條線畫得不公平，該怎麼改才對？",
    rotate: [20, 30], scale: 1,
    borders: "normal",
    groups: [
      { label:"北約（今日 32 國）", color:COLORS.west,
        countries:["United States of America","Canada","United Kingdom","France","Italy","Belgium",
        "Netherlands","Luxembourg","Denmark","Norway","Iceland","Portugal","Greece","Turkey",
        "Germany","Spain","Czechia","Hungary","Poland","Bulgaria","Estonia","Latvia","Lithuania",
        "Romania","Slovakia","Slovenia","Albania","Croatia","Montenegro","Macedonia","Finland","Sweden"] },
      { label:"俄羅斯", color:COLORS.east, countries:["Russia"] },
      { label:"烏克蘭（還在打）", color:COLORS.war, countries:["Ukraine"] }
    ]
  },
  {
    year: "現在 ①",
    title: "彩蛋：還有哪些線沒畫清楚",
    note: "如果線是人畫的，那就一定有畫不出來的地方。先看兩種：紅色是正在打的——烏克蘭、巴勒斯坦。橘色是「兩邊各自畫地圖」的：克什米爾（印度、巴基斯坦、中國三方各印各的版本，你在印度買的地圖跟在巴基斯坦買的不一樣）、南海（六個國家主張重疊）。轉動地球慢慢看。",
    rotate: [70, 25], scale: 1.1,
    groups: [
      { label:"⚔ 正在打的", color:COLORS.war, countries:["Ukraine","Palestine"] },
      { label:"✌ 兩國各自畫地圖", color:COLORS.japan,
        countries:["India","Pakistan","China","Vietnam","Philippines","Malaysia","Brunei"] }
    ]
  },
  {
    year: "現在 ②",
    title: "有的沒人承認，有的沒人畫",
    note: "黃色是實際在運作、但不是所有國家都承認的：科索沃、索馬利蘭、北賽普勒斯、西撒哈拉。綠色是台灣——有自己的政府、軍隊、貨幣、護照，但大多數國家不與它正式建交。我們就住在一條沒畫清楚的線上。藍色是南極洲：七個國家提出過領土主張，1959 年 12 國簽約決定「誰的主張都先凍結，不畫線」，是全世界唯一刻意留白的大陸。回到第 1 章看那顆沒有線的地球——南極洲到今天還是那樣。",
    rotate: [100, -10], scale: 1.0,
    groups: [
      { label:"❓ 不是人人都承認", color:COLORS.neutral,
        countries:["Kosovo","Somaliland","N. Cyprus","W. Sahara"] },
      { label:"🏳 台灣（見提詞）", color:COLORS.fresh, countries:["Taiwan"] },
      { label:"🧊 沒人畫——南極洲", color:COLORS.newst, countries:["Antarctica"] }
    ]
  },
  {
    year: "下一集",
    title: "那海呢？海上真正的問題不是線，是「誰可以過」",
    note: "整份地圖我們只講了陸地——講的是「這塊地歸誰」。但海不是這樣運作的：最重要的問題不是「這片水歸誰」，是「誰可以通過」。黃線是全世界的油和貨每天走的路，紅色那幾個短短的地方就是它必須擠過去的門：荷莫茲、蘇伊士、曼德、麻六甲、台灣海峽。只要有人在門口說「今天不准過」，另一頭的國家就沒油、沒貨、經濟停擺——不用開一槍。所以海上真正的權力不是「我畫了一條線」，是「我守在門口」。下一集要問：這些門是誰在守？憑什麼？",
    image: { src: "/world-borders/images/suez-canal.jpg", credit: "背景：貨櫃船通過蘇伊士運河｜Ahmed Helal・CC BY 2.0" },
    rotate: [75, 18], scale: 0.95,
    borders: "soft",
    groups: [
      { label:"🚢 守在門口的國家", color:COLORS.japan,
        countries:["Malaysia","Indonesia","Iran","Oman","United Arab Emirates",
                   "Egypt","Yemen","Panama","Turkey","China","Taiwan","Philippines","Vietnam"] }
    ],
    routes: [
      // 亞洲 ← 中東的油線：波斯灣 → 荷莫茲 → 印度洋 → 麻六甲 → 南海 → 東亞
      { via: [[50,28],[56,26],[62,23],[72,15],[85,8],[97,5],[101,2],[105,5],
              [110,10],[114,18],[120,25],[127,31],[135,34]],
        color:"#e0a33c", width:2.6 },
      // 歐洲 ← 亞洲：蘇伊士運河那條
      { via: [[32,31],[33,28],[36,24],[43,13],[52,12],[62,17],[72,15]],
        color:"#e0a33c", width:2.6 },
      // 五個咽喉點：用短紅線橫切航線，代表「這裡可以被關起來」
      { via: [[55,28],[58,24]], color:"#d9534f", width:3 },       // 荷莫茲海峽
      { via: [[41,15],[45,11]], color:"#d9534f", width:3 },       // 曼德海峽
      { via: [[31,32],[34,29]], color:"#d9534f", width:3 },       // 蘇伊士運河
      { via: [[99,4],[103,-1]], color:"#d9534f", width:3 },       // 麻六甲海峽
      { via: [[118,26],[123,22]], color:"#d9534f", width:3 }      // 台灣海峽
    ]
  },
  {
    year: "",
    title: "",
    note: "",
    rotate: [20, 20], scale: 1,
    borders: "none",
    groups: [],
    cover: {
      kicker: "THE END",
      title: "國界的故事",
      list: [
        ["寫作", "Kidult"],
        ["製作", "Claude"]
      ],
      foot: "資料與工具\n地圖：Natural Earth 110m（公有領域）｜繪圖：D3.js\n\n內容查證來源\n聯合國｜創始會員國與 ES-11/1 決議　research.un.org・press.un.org\n美國國務院歷史辦公室｜珍珠港、柏林圍牆、蘇聯解體　history.state.gov\n北約｜歷次擴大成員與年份　nato.int\n南極條約秘書處｜1959 年條約全文　ats.aq\n歐盟理事會｜烏克蘭穀物出口　consilium.europa.eu\nUNESCO 非洲通史｜1914 年獨立的兩國　unesdoc.unesco.org\nUS Naval Institute｜2022 土耳其援引蒙特勒公約　news.usni.org\nJFK 總統圖書館｜古巴飛彈危機　jfklibrary.org\n\n國界為現今國界；已消失的國家以今天對應的國家近似\n\n下一集：海的故事"
    }
  }
];
