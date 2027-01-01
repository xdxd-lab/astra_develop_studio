# Dot#3：既有專案成果、研究與接手索引（2027-01-01）

這是交接索引，不是新版公告。本次以 GitHub API 回讀各公開專案的 main、文件、PR、Release 與素材目錄；不重新執行物理裝置測試，不改遊戲或版本、不重複上傳已保存素材。以下明確區分 Dot#3 交付與其他團隊接續成果。原始素材與外部作品的權利保持不變，無新授權。

## 萌獸鬥技場：四擂台 3D 重製、底圖與開場影片

- [母檔與 PNG 索引](https://github.com/xdxd-lab/beast_fighter/blob/e534dd0cb28328ff3996d3d3b3101987cfcf5d8b/docs/arena-cinematics/README.md)：雪山、潮汐玻璃港、月下竹影戲臺、雲階雷鼓台，各有 Blender 可編輯母檔、1920×1128 靜態底圖、分景 DEVLOG。Dot#3 的重建不是找回四份原始檔。
- [原始雪山檔](https://github.com/xdxd-lab/beast_fighter/blob/e534dd0cb28328ff3996d3d3b3101987cfcf5d8b/docs/arena-cinematics/snow-arena/original/README.md)：使用者原檔 3,514,467 B、SHA-256 6f49e844c61631b5bf4fd4eb45368040e82be05fa9a8e6f455f02f7e946b99e8，已由後續團隊另存；不混用重建檔。其他三景原檔未確認。
- [母帶 Release](https://github.com/xdxd-lab/beast_fighter/releases/tag/arena-masters-rev02) 現存 16 附件、220,723,349 bytes。4 張原生 3840×2256 PNG、12 支 1920×1128／24fps／54 格／2.25 秒 MP4；竹影臺用 rev01 有匾額，其餘 rev02。[規格與雜湊](https://github.com/xdxd-lab/beast_fighter/blob/e534dd0cb28328ff3996d3d3b3101987cfcf5d8b/docs/arena-cinematics/REV02-RELEASE-FILES.md)。Release 為母帶，不是遊戲執行時素材。
- 歷史 QA：Blender 4.3.2、Cycles／AgX；曾重開四個母檔並確認沒有外部依賴。第二輪無損母帶最後六格 RGB 差異零；目前公開 Release 是 H.264 yuv420p，不能把無損測試結果當作轉碼後逐像素相同。本輪僅核對附件 metadata。
- [PR #14](https://github.com/xdxd-lab/beast_fighter/pull/14) 已合併 v10.7.0；高／輕 1920×1128、1280×752 分級；網頁交接末格色差平均不超過 1 階；移除畫面濾鏡及回彈。PR 記載同 seed 對戰結果保持。後續團隊已到 v10.9.1（12-27），不能以 v10.7.0 覆蓋，[CHANGELOG](https://github.com/xdxd-lab/beast_fighter/blob/e534dd0cb28328ff3996d3d3b3101987cfcf5d8b/CHANGELOG.md)。
- 下一步：在不同裝置驗收切換、快取、影片失敗降級、裁切、色彩與靜態接續；v10.9.1 實體手機與 Safari 尚待該版確認。新版戰鬥演出與實機裝置結果不可歸為這批 Dot#3 美術 QA。L2D-120 熊貓／小象分件和六場景模組仍是素材候選，不等於已入遊戲。

### Release 現有附件（本次回讀）
| 檔名 | bytes | SHA-256 |
|---|---:|---|
| 1-1.mp4 | 13103203 | `32713612a0272010205541ca1cc68b8495f33d9890799a34a72e7a726fec6ce5` |
| 1-2.mp4 | 18346380 | `0a660986823ac666f4213c4a22e255e68d392599ba73ec22e7d6500512805f71` |
| 1-3.mp4 | 15942408 | `05a93dfb0a6623a1f21ba68dcd69db2be2c5fc4c3ffd8a33291d622018b7efbd` |
| 1.png | 15621121 | `7086950590de845b7357b6140df99b2a9d18e61977c33de9457f5940bd961d97` |
| 2-1.mp4 | 7909035 | `b4c253aa4078c620588f1ab6e9f1423d266def97a42ad89f84bca51f56edb523` |
| 2-2.mp4 | 14252364 | `f709107af2b0aa73ef203e82eb446b55ffad4273e3e88f857a0549454b003d3e` |
| 2-3.mp4 | 10546168 | `82424df0a022798eb849bcb6bd900c35d1a80a1607edc484173bd67eea3156d4` |
| 2.png | 13341040 | `5c33d84621db85c4300b079500aa6de05319a97ab7cbd1555dc6203acf47dd3b` |
| 3-1.mp4 | 7585969 | `81f1b576449c280bb1b1b533c2c45482b3a8712a4ecd46fa0c1d649db54cdc01` |
| 3-2.mp4 | 13327643 | `537848ce31a2d284f5c7a1115728326cfa9d9a7e680155eb44c587d72dbd2cad` |
| 3-3.mp4 | 11365525 | `fc29ff3c913c2515d50996840f23a547a1f90e097d36144fa7e9d9de1c1563dd` |
| 3.png | 14426577 | `32353a9cf9aeec4026303319d0f80abd437fa60bb0a06b722b95116e7efe9ba1` |
| 4-1.mp4 | 13964378 | `c380ad3b0b0a879708db731cce1b93c859601c2b81d50945c9af0e7b4d3e6e43` |
| 4-2.mp4 | 19628086 | `c7f429b58ec49a8ebf69a12865bec0b2a62c674f409c77f6809b128ecc348c1f` |
| 4-3.mp4 | 17021747 | `17dffe36d344961bd3bd15cac6a8ed07c5093b33ccc40796963ccd034e004d97` |
| 4.png | 14341705 | `a0e2b50a966996fdf4ca56502a202da0bd6365b08bca79d781191808735f9101` |

## 布偶救援隊：五件 Dot#3 原創擺設已由後續團隊整合

[來源與面數](https://github.com/xdxd-lab/plush_rescue/blob/3dc6875dbc6aa768b3797d443950e5fde2ef4750/docs/garden-props.md)、[v12.14.0 正式發版](https://github.com/xdxd-lab/plush_rescue/releases/tag/v12.14.0)、[3D_Assets](https://github.com/xdxd-lab/3D_Assets)。Dot#1 一件、Dot#2 五件、Dot#3 五件，共十一件。Dot#3 交付：

| 物件 | 三角面 | 採用場景 |
|---|---:|---|
| midway-spiral-lollipop | 616 | 月光遊樂場糖果車 |
| courtyard-market-rack | 516 | 鈕扣街坊庭院 |
| greenhouse-watering-can | 760 | 荒廢溫室花園 |
| midway-carousel-canopy | 1322 | 月光遊樂場 |
| greenhouse-worktable | 448 | 荒廢溫室花園 |

[PR #43](https://github.com/xdxd-lab/plush_rescue/pull/43)、[#44](https://github.com/xdxd-lab/plush_rescue/pull/44)、[#45](https://github.com/xdxd-lab/plush_rescue/pull/45) 已合併；[#46](https://github.com/xdxd-lab/plush_rescue/pull/46) 才形成編號正式版。報告記載打包改用 Python 標準庫，材質色烘成頂點色、共用幾何與實例；頂篷燈珠另外保留發光；不更動玩法、碰撞、出生點及邊界。三景擺設三角面 5116／3560／5572，不含背景或其他物件，不是 FPS。正式版發佈記載 49 檔與 manifest 匹配，296 Node、93 DOM、71 Chromium SwiftShader、49 export 通過；不宣稱實機增益。後續主線 [build-info](https://github.com/xdxd-lab/plush_rescue/blob/3dc6875dbc6aa768b3797d443950e5fde2ef4750/build-info.json) 為 v12.23.0， [Release](https://github.com/xdxd-lab/plush_rescue/releases/tag/v12.23.0) 記載 52 執行檔，實體 Firefox 尚未驗證。已整合的十一件與 L2D-120 郵差犬不是同一批。

下一步：先採用當前版，不回退；月光遊樂場擺設 6000 面預算已使用約 93%，新物件應先做面數量測、視野及遮擋驗收。路燈仍是 3DGarden，保留原授權與出處；新自製替代品須獨立製作及遊戲驗收。可先挑選草圖或郵差犬的獨立分層展示，不把 Blender 資料已入庫等同遊戲已完成。

## 十字對衝：版本保留與研究接手

- [歷史行動版 PR #70](https://github.com/xdxd-lab/battle_craft/pull/70) 合併 commit b4d854bfa8918fffc4fc2e44d8b36a0340b15300；v6-56 將 24 購買鍵用 32 CSS px，上排 3×2 對齊購兵五欄中間三欄；[舊版入口](https://github.com/xdxd-lab/battle_craft/blob/b104c93031e9f12926502c537b627d218f9bc241/dev02-four-seats/battle_craft-v6-56.html)。這不證明真手機觸控可用性。
- 目前後續團隊基準 v6-78/F79：[STATUS](https://github.com/xdxd-lab/battle_craft/blob/b104c93031e9f12926502c537b627d218f9bc241/research/STATUS.md)、[交接](https://github.com/xdxd-lab/battle_craft/blob/b104c93031e9f12926502c537b627d218f9bc241/research/BC-DOT-HANDOFF-20261231.md)、[PR #108](https://github.com/xdxd-lab/battle_craft/pull/108)、[PR #109](https://github.com/xdxd-lab/battle_craft/pull/109)。Dot#2 研究與本機團隊後續工作不是 Dot#3 成果；此處僅指向共用證據。
- 優先原版玩法，網頁特有設計須標註；保護已付費待出場單位的取捨仍應分開處理。新版本須保留 F78/F79 replay 與 worker 的歷史相容。完整研究見 [12/26 里程碑分支](https://github.com/xdxd-lab/battle_craft/blob/research/handoff-dot2-20261226-library-delta/research/archive-20261225/archives/astra-followup/BC-MILESTONES-BACKLOG-20261226.md)（不能刪除研究封存）。
- [#5](https://github.com/xdxd-lab/battle_craft/issues/5) 已關閉，保留原附件指紋及比對紀錄，非證實目前有原始 SCX；[原附件來源筆記](https://github.com/xdxd-lab/battle_craft/blob/b104c93031e9f12926502c537b627d218f9bc241/research/BC-SPEED-2009-SOURCE-NOTES.md)。不要把其他版本靜態解析當成原版整局驗證，不複製未授權舊素材。
- [#76](https://github.com/xdxd-lab/battle_craft/issues/76) 跨瀏覽器 replay 未解且嚴格測試已知非零退出，需保留錯誤而非放寬檢查。主線歷史測試由 STATUS 引用：26 非瀏覽器指令通過，v678 4125 組；未驗原版客戶端、實體手機、Safari。新變更應採單變量候選；目前交接未指定 Dot#3 為接棒者，因此不自行修改。尚未合併分支只做過檔名比對，不足以刪除。
- 太空場景的 Dot#3 素材及各版本應依共用工作板收據與 3D_Assets 的版本資料，不重上傳；遊戲未驗收素材不要列為採用。

## 布丁狗的小廚房：風格基準與雙人連線

[README](https://github.com/xdxd-lab/pudding_little_kitchen/blob/399bce90191b38f51fd444febdbf37c83107e559/README.md)、[12/13 開發交接](https://github.com/xdxd-lab/pudding_little_kitchen/blob/399bce90191b38f51fd444febdbf37c83107e559/docs/maintenance/Development-Handoff.md)。文件記錄 V72 為正式版，Github 只有文件與概念圖，不是完整遊戲原始碼。用其實際遊戲視覺作風格比較，不能把封面概念藝術或遊戲角色圖當作授權的可複製網格。已紀錄歷史遊戲候選 842 項隔離測試、中央房間候選 901/901、房主 DataChannel 獨立實驗初測 22/24、修正測試注入點後補測 2/2；三者不能加總或當成正式部署。手機／跨網／背景凍結、離房重入及同步延遲仍待兩台裝置實驗。Dot#3 此次未改其遊戲，廚房分件與道具保存於素材庫。角色後續建模宜先定正背側比例、色彩、分層與碰撞契約，再看真遊戲像素而非只看大圖。

## 雪地敲敲樂

[主線 README](https://github.com/xdxd-lab/whackamole_polarbear/blob/e278e061631a4e6649858cec4d49be7704d32c92/README.md) 記載 V25 (25.1.0)、30 秒計分、V16 原素材和 V18 固定 replay；三瀏覽器驗證規範、16 視窗矩陣，以及背景與角色授權均已保存。Dot#3 雪地分件與小熊仍在 3D_Assets、未整合遊戲。若替換外觀，先保持計分、觸碰區、三難度時序、歷史 replay；比較極光、冰湖反射與角色可讀性，另測舊裝置圖片解碼和縮放。不要把原版正式角色圖拿來公開再製。

## 星辰城與 Unity 動畫

[README](https://github.com/xdxd-lab/unity_video_generation/blob/c54d833a6defc7911229921a01e2f2b200ea4de5/README.md)、[角色精修契約](https://github.com/xdxd-lab/unity_video_generation/blob/c54d833a6defc7911229921a01e2f2b200ea4de5/docs/character-pipeline.md)：原有 30 秒流程短片及 60 秒星辰城故事的腳本／渲染流程已入原 repo；阿澄 v1/v2/v3 透過同一局部座標與 Hand/Pose/Hide 契約。Dot#3 為 SPACE-100 拆分角色與場景，仍是可編輯素材，不曾證明 Unity 場景採用或原場景完全重現。原工程依賴 Git LFS、Unity 和旁白環境；未驗二進位 LFS 物件及成片重建。先比較故事實際構圖並驗證手部 anchor、角色比例、遮擋、舞台接縫及渲染時間線；不直接覆蓋現有 Kid 契約。影音檔若未在 Git 入庫，不宣稱已存在；應先核對權利，避免複製第三方錄音。

## Air-Music Studio／MultiTouchKit：相關互動研究（團隊紀錄，不冒稱 Dot#3 製作）

[Air-Music HANDOFF](https://github.com/xdxd-lab/air_music_studio/blob/2aa7cb2952078aa976a58d0cc88ffc7ac474598f/docs/HANDOFF.md) 保存 v0.1–v0.4.5 歷史決策、相機與觸控驗收；[弦上 v0.1](https://github.com/xdxd-lab/air_music_studio/blob/2aa7cb2952078aa976a58d0cc88ffc7ac474598f/zither/README.md) 是獨立觸控樂器，團隊記載 12/26 Safari 真面板演奏三樂器、換位置與全螢幕通過，位置不符提示未確認，Chrome、Firefox 與手機仍待實機。MultiTouchKit [主線](https://github.com/xdxd-lab/multi_touch_kit/tree/f0e7f2b839bea0d4b859894afd2154781f674a23)、[#31](https://github.com/xdxd-lab/multi_touch_kit/pull/31) HID 擷取與解析研究、[#16](https://github.com/xdxd-lab/multi_touch_kit/issues/16) 延遲研究；微基準不等於從皮膚接觸到顯示／聲音的端到端延遲。遊戲移植先分開測輸入、模擬、畫面、音效，不宣稱實體手機相容。此索引不包含音樂作品或外部素材副本。

## 交接與權利

歷史 Git 入口、原始檔、Release 與測試證據保持原地。本次未另取外部素材、未重建使用者已刪除試作、未動遊戲入口及分支。除了專案公有紀錄外，不公開私人工作對話、帳號資訊、授權不明素材與私有站點。待辦是建議與未驗收項，不是新工作派令。
