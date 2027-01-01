# Dot#3 影片製作成果與接手記錄（2027-01-01）

## 封存原則
本次只整理既有成果，不重製、不覆蓋、不把測試當成正式作品。原始動畫和遊戲實驗分開存放。影片、BLEND、腳本已有完整可定位的 Git 版本者不重複上傳。如下為本次直接讀取 GitHub `main` 的固定快照 `8c71eca26f76d49868e5bb2602859e26ab5cb865`；Git tree 未截斷，`video_studio/` 下共 51 個 blob、71,470,279 bytes。附 [檔案清冊](inventory.json) 含精確路徑、位元組數和 Git blob SHA，並非本次重新下載檔案計算 SHA-256 的結果。

## 原始影像作品
| 作品 | 現存正式素材與來源 | 驗證範圍 |
|---|---|---|
| 穿越星潮（Starlight Crossing） | [24 秒成片](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/release/Starlight_Crossing_Master.mp4)、[全景轉動示範](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/release/Starlight_360_Turn.mp4)、[點火 BLEND](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/source/blender/Starlight_Ignition.blend)、[飛行 BLEND](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/source/blender/Starlight_Crossing.blend)、[製作指南](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/docs/project-guide.zh-TW.md) | 原記錄：120+456 格、24 fps、Cycles CPU；星門 GLB 40,272 tris／6 材質回讀通過。球面圖 4096×2048 支援固定點環視，不代表移動相機的全 3D；4K 封面不代表所有遠景皆原生 4K。 |
| 追風過沙海（Riders of the Golden Wind） | [48 秒 1440p 成片](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/projects/golden-wind/media/Golden_Wind_1440p.mp4)、[BLEND](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/projects/golden-wind/source/Riders_of_the_Golden_Wind.blend)、[六鏡頭交接](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/projects/golden-wind/docs/%E5%88%B6%E4%BD%9C%E8%88%87%E4%BA%A4%E6%8E%A5.md)、[角色建模](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/projects/golden-wind/source/characters.py) | 原記錄：24 fps、1152 格、最後採 2560×1440 渲染格；修掉三段遮擋，末鏡留短暫單人遮擋。既有 BLEND 內封裝遠景；重跑場景建置須另有 plate_2–6.jpg。原圖 1672×941，不等於原生 1440p/4K。布丁狗是非官方同人造型，角色權利未移轉；不授權新增第三方素材。 |
| 最後一束星光（舊作） | [原封存說明](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/archive/2026-11-12-last-starlight/README.md)、[1080p 舊片](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/archive/2026-11-12-last-starlight/Last_Starlight_Legacy_1080p.mp4) | FFmpeg 2D 運鏡，不是 Unity 作品；原故事、字幕及原創配樂在既有封存。不重新生成音樂。 |
| 沙漠光照測試（舊作） | [原封存說明](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/archive/2026-11-13-desert-light-test/README.md)、[ZIP](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/archive/2026-11-13-desert-light-test/desert-light-test.zip) | 離線 Cycles，未驗證手機或即時渲染。 |
| 沙海行（舊場景資產） | [原封存說明](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/archive/2026-desert-sword-flight/README.md)、[城市 BLEND](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/archive/2026-desert-sword-flight/asset-source/ancient-city.blend)、[生成腳本](https://github.com/xdxd-lab/astra_develop_studio/blob/8c71eca26f76d49868e5bb2602859e26ab5cb865/video_studio/archive/2026-desert-sword-flight/asset-source/build_assets.py) | 兩份 BLEND、兩份 GLB；可評估後再導入遊戲，非舊控制系統移植。 |

本次查核是 Git blob/path 與原有 Markdown 的讀回；未重新播放／渲染所有大檔，歷史測試與此次驗證須區分。

## 影片製作接續建議（未執行）
1. 鏡頭變更前先鎖定原始 BLEND，使用獨立版本資料夾，先試渲染代表格與遮擋最嚴重格，再重跑全片；不要將原已修好的沙海相機再次套用修復腳本。
2. Blender 4.3.2；FFmpeg libx264/libass；NumPy、SciPy、Pillow、Noto CJK 依各專案文件。先試單格，CPU/GPU 渲染器不能假設相同。可另輸出純影像、不含音樂的試片。
3. 若改為遊戲，以可轉視角三維近中景、GLB 資產和獨立材質為起點，不將原影片的單張遠景當作可探勘空間；以真實手機／Safari 的幀時間和顯存、材質透明排序驗收，不以伺服器渲染結果替代。
4. 角色、參考圖、原創音樂、外部模型逐項註記來源與可公開權利；完整公開授權不因 GitHub 既有作品可讀而成立。不要再複製不明授權內容。

## Teamwork 影片待權利／來源查核
這系列先前只做過檔案查找，未確認為 Dot#3 自行創作。2027-01-01 的已保存檔案清冊顯示（皆為既有上傳，不是 Dot 生成）：
- `Teamwork-2K.mp4`：313,600,066 bytes。
- `Teamwork-02.mp4`：236,782,970 bytes。
- `Teamwork-02-2K.mp4`：406,315,774 bytes。
- 精確檔名 `Teamwork.mp4` 仍未找到；不要把 -02 當成同一個原檔。
本次以 xdxd-lab GitHub 程式碼搜尋查詢 Teamwork、Teamwork.mp4、Teamwork-2K.mp4，均無回傳結果；搜尋結果不能排除其他分支、非索引或大型附件。已保存的原檔仍保留在原權限空間；不搬入公開倉庫、不公開私有下載連結，需先確定共同作品來源、公開權利、影音內容及適合大型檔案的目的地。若確認可公開，保留原位元組、SHA-256 和解析度/時長/音軌資料，不以轉碼代替原檔。

## 波啵（Bobo）角色創作記錄
原始設計方向為可愛的藍紫漸層果凍小夥伴、捲尖、深色眼睛與笑容，會眨眼、彈跳、揮手。設計曾以勇者鬥惡龍史萊姆的官方商品為風格參考；非官方衍生作品，不主張相同角色或外部素材的權利。動作原規格包含九個狀態、十六視線，已做 GIF 預覽、sprite sheet、QA 與藝術來源封裝。已保存的創作檔名如下，未複製至公共倉庫：
- Bobo-final.gif（103,165 bytes）
- Bobo-slime.gif（110,271 bytes）
- Bobo-spritesheet.png（2,383,992 bytes）
- Bobo-preview-and-QA.zip（5,756,848 bytes）
- Bobo-art-sources.zip（15,555,521 bytes）
原素材尚未逐張審查，不能證明不存在既有參考圖、專有平台資料或第三方角色權利；先保留原權限，移植時由獨立原創版本、清晰權利標註和通用 spritesheet 開始。這份記錄不含帳戶資料與聊天室內容。

已依使用者先前明確決定，不恢復其不再保留的架空台北試驗成果。
