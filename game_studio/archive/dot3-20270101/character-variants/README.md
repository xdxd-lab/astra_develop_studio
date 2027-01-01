# Dot#3：歷史飛劍版本與沙漠衝浪原型封存（2027-01-01）

這不是新版發佈。以下依實際原始 ZIP、HTML、README、QA 回讀整理。保留歷史模型與玩法的區別；不得把私人同人測試冒充開源角色資產。公開部分沒有第三方角色模型、照片、角色生成器、角色貼圖、完整合照或含此類角色的遊戲包，也不含私人站點位置。原始同人檔案完整留在個人離線備份，並有 SHA-256 對照。

## 可重建、可公開的原始沙漠衝浪（無騎手版本）

[sand-surf-original/](sand-surf-original/) 收錄原始 `Sand-Surf-Studio.zip` 的逐位元組分片（30 份，前 29 份各 524288 bytes；依序連接而非單獨解壓）。下載本目錄後：

```bash
cat Sand-Surf-Studio.zip.part??? > Sand-Surf-Studio.zip
printf '%s  %s\n' 0cdca5ec9cae109f1ba4a83fd46feebe21e404b03f9be844ec318332d6e3dd0d Sand-Surf-Studio.zip | sha256sum -c -
unzip -t Sand-Surf-Studio.zip
unzip Sand-Surf-Studio.zip
```

內含原始 11,398,325 bytes 的單檔遊戲（位元組已與獨立 HTML 比對）及六個 Blender 專案、源碼、原生網格、測試、Three.js 授權文字。開啟 `Sand-Surf-Studio/deliver/Sand-Surf.html`。遊戲依瀏覽器使用 WebGPU 或 WebGL 2，不需網路。原始三把飛劍每把 135,960 個三角面；日輪靈環 4,720、沙海古塔 1,712、鏡湖神殿 14,584。每圈約 4.45 公里、兩圈、24 靈環/圈、五位 AI；固定 240 Hz 物理、C 鍵 54 秒六段導覽並凍結計時。三劍各有加速、轉向與極速差異。原始音效為 Web Audio 即時振盪器、雜訊及濾波；未使用外部錄音。重建方法與歷史驗證見 ZIP 內 README。原始 Blender 與 HTML 在這次封存中沒有重新渲染／跑瀏覽器，不宣稱實體 Android 驗證。

## 歷史版本

| 版本 | 玩家模型與變更 | 純三角面（流暢／精細） | 含特效與陰影／draws（歷史 QA） |
|---|---|---:|---:|
| 極速傳說 v7 | 御劍初版，固定相對路面高度，金藍排氣，劍尖與追尾視角 | 30,600 / 126,180 | 30,610 / 126,190；19 |
| v8 | 植絨重製，中央劍脊、月牙護手、藍寶石劍尾；可 mipmap 程序法線 | 14,792 / 47,184 | 14,802 / 47,194；14 |
| v9 | 3D 身體與服貼 2.5D 表情；起跑和完賽前側鏡頭、呼吸與前傾 | 11,416 / 33,578（由 QA 含效果數扣 10） | 11,426 / 33,588；14 |
| v10 | 較直立的身體比例、星藍背包、肩帶及後方標記 | 14,668 / 41,526 | 14,678 / 41,536；18 |

- v7–v10 共用 2,224.612 公尺霓灣環線、兩圈、五台汽車對手，固定物理 240 Hz，未開放升降；路面坡度仍使世界 Y 改變。巡航姿勢變化不影響碰撞。未來要自由升降，應另設載具高度狀態、碰撞與相機，不破壞既有路線。
- v9/v10 參考[小廚房專案](https://github.com/xdxd-lab/pudding_little_kitchen)實際可玩 V72，而非概念橫幅。未複製對方程式、貼圖或模型。建議保留低成本表面服貼的表情方法而不是直接複製角色形象。
- v10 的公開前次 QA 資料記載手機/高細節各 1,050 條射線、合計 2,100 條，六個後方測試角度可見標記；不代表實機任意距離可見。模擬 60/90/120 Hz 每秒均 240 步，1 秒速度一致 33.031632 m/s。v7/v8/v9/v10 測試使用 synthetic renderer。無實體 Android GPU/FPS 證據。
- 沙漠衝浪飛劍騎手篇：新增四位參考角色（私人同人模型）及其動作、全員合照、直橫排版、對手簡化模型、可搭三把飛劍。10 個 Blender 專案，三劍及前三個環境模型延續原始設計。四角色歷史三角面 45,388、74,108、132,352、41,636，包含替換表情和配件。固定 240 Hz / 兩圈；舊 README 記載 Chromium 軟體繪圖 WebGPU/WebGL2，十二種搭配及觸控模擬；未驗證實體設備。離線 ZIP 內 HTML 與獨立發行 HTML 逐位元組一致。

## 可重用程式片段、QA

[core-source/](core-source/) 保留各版摘出的獨立路線、物理、競賽、車輛、顯示、特效、程序音效程式及有關測試的原始文字。這些不是可獨立運行的完整 v7–v10 或 Rider 遊戲；缺少角色資產、建置/畫面入口和依賴等，需在授權明確的原創角色替代方案或私人原始包中整合。沒有改寫原版玩法或在本次封存重跑 QA。

## 原始檔與恢復指紋

| 原始檔 | bytes | SHA-256 | 保存處理 |
|---|---:|---|---|
| `Custard-Crescent-Face.png` | 1180835 | `f204a22f0f5ca8e4e56d811715cce6b2d1b0c581380c97e3cb061b1b43388a98` | 私人原始備份 |
| `Custard-Crescent-Preview.png` | 1670712 | `ab6dbd703d18006cc579b93a1de3e73fd2bb4f2fd6b562cd908e1f685231cdb0` | 私人原始備份 |
| `Custard-Starlight-Preview.png` | 1618213 | `9d966cb4a178779259a52ece66754ce1259a6a0d4d186465d59d5f7acd304246` | 私人原始備份 |
| `Pompompurin-v10-Character-Sheet.jpg` | 217676 | `3b291d3818691b28b56238250279f0efb346b8014c77648e26abe0c322844b46` | 私人原始備份 |
| `Sand-Surf-Offline.zip` | 7333852 | `9d3db708a7a9ca8f54b3ec387f2169a4beb5bc5d644202ae6242cd8c07f0b3b5` | 私人原始備份 |
| `Sand-Surf-Riders-Studio.zip` | 29225513 | `08945df0c6f8822870bb7e3337ddb8c26f16b29fcf9fe7e57f9f5a1199a6e03b` | 私人原始備份 |
| `Sand-Surf-Riders.html` | 16936129 | `96f71471c2585701faf9cbd8b36d5d8a449a5740fe84c70f59032b46d4b14f85` | 私人原始備份 |
| `Sand-Surf-Riders.png` | 2645358 | `e10ba4b2fcbc5589affe681d4ab7413f3923c90bc2ce2b63d9ee7b2358f2e120` | 私人原始備份 |
| `Sand-Surf-Studio.zip` | 15296107 | `0cdca5ec9cae109f1ba4a83fd46feebe21e404b03f9be844ec318332d6e3dd0d` | 公開原始 ZIP 分片 |
| `Sand-Surf.html` | 11398325 | `36d471fa28972c2e2d26d11bd16b63b9611a123b795c76159b636725a9c2e802` | 公開原始 ZIP 內含檔 |
| `Solar-Rune-Preview.png` | 1717030 | `eeb37da95101242cc8cf87ebd218f8eed6a628955bea8c58d449e46a4216d1bf` | 私人原始備份 |
| `Speed-Legend-v10-Source.zip` | 14892692 | `67f6e54d24bb6b4e017cd66784a260251f111b674d10a961d9e887440e28e3f7` | 私人原始備份 |
| `Speed-Legend-v10-Star-Pack.html` | 1032988 | `4ab8aeee95d2bc46cca4cc4ad15459b9dfd16646d5447544512e8b05a1268e3f` | 私人原始備份 |
| `Speed-Legend-v7-Magic-Flight.html` | 1022626 | `cf08325b1b84de65c25284e8aa7da43bdd505624b2b8a9721718873d0db7bf3b` | 私人原始備份 |
| `Speed-Legend-v7-Source.zip` | 4760567 | `4aea60237753bad84ab81168ec4446dfdbda70f0a9f18df5c0875811cd0f5c02` | 私人原始備份 |
| `Speed-Legend-v8-Custard-Flock.html` | 1026367 | `e72283c112802828482a0bce61ac410ffa65292395896f97ef343b9a9921b881` | 私人原始備份 |
| `Speed-Legend-v8-Source.zip` | 15236141 | `7f22cf93c58096d2ed96003ef956888d5f2628424e3d3cb9fb5cd2a7bf6d2506` | 私人原始備份 |
| `Speed-Legend-v9-Custard-Starlight.html` | 1029541 | `9f04ee85ec85962eeec94d4eb809c0505118c868499ec175dadc571da28c251a` | 私人原始備份 |
| `Speed-Legend-v9-Source.zip` | 14488214 | `15640b01ee5bbc6605338bf29098ded8aef31896cc39e2a095ba97668d6c778e` | 私人原始備份 |
| `forge.py` | 26292 | `11a94518dbdc3650620725fb0d06581925b91423cc7c8bff3dc6938a5a0c8de8` | 公開原始 ZIP 內含檔 |

所有原始 ZIP 本次 CRC 測試通過；私人原始備份亦包含完整逐檔 SHA256SUMS，逐檔比對通過。私人資料不在此公開存放；如需轉移，向成果擁有者取得私人備份，不可由此推定第三方角色公開授權。

## 後續建議

1. 先維持固定 240 Hz 的物理與 60/90/120 Hz 畫面解耦，實體設備測量 frame time、dropped frames、耗電和畫質降級。模型三角面不是 FPS。
2. 先用原始六專案無騎手版本確認離線建置、兩圈重播與 C 鍵凍結，再接入使用權明確的自製角色、背包與飛劍。
3. 保留玩家單獨 LOD、AI 簡模、程序法線與合批；不為達面數而盲目加密。3D 身體＋2.5D 表情可以兼顧可愛感與設備負擔。
4. 將角色原始母檔、各 LOD、透明畫布、測試報告和遊戲整合狀態分開。原始歷史版不能覆蓋，公開版不得借用他人素材。
