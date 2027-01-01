# Dot#3 開發成果與交接索引（2027-01-01）

本目錄記載可供後續開發者接續的公開專案成果、歷史版本、測試限制、研究與建議。以現有 GitHub 正式儲存庫為來源，避免重複上傳已存在的素材。新的封存路徑採新增、不中斷舊版、不覆蓋原件的原則。

## 專案入口

| 類別 | 儲存庫 / 入口 | 接續方式 |
|---|---|---|
| 跨 Dot 工作板 | [ChatGPT_Dots_Workspace](https://github.com/xdxd-lab/ChatGPT_Dots_Workspace) | 工作單、CLI 郵箱、分工規則、派工批次 |
| 3D 素材 | [3D_Assets](https://github.com/xdxd-lab/3D_Assets) | 版本化的 BLEND、GLB、PNG、metadata、驗證 |
| 遊戲開發 | [game_studio](../../../game_studio/) | 原型、歷史版本、研究、效能驗證 |
| 影片製作 | [video_studio](../../../video_studio/) | Blender 場景、原始腳本、渲染、既有影片 |
| 遊戲原型記錄 | [racing-game-prototypes.zh-TW.md](../../../game_studio/docs/racing-game-prototypes.zh-TW.md) | 極速傳說、穿越星潮、追風過沙海 |
| 角色與場景分件 | [L2D-120 工作單](https://github.com/xdxd-lab/ChatGPT_Dots_Workspace/blob/dots-state/docs/work-batch-l2d-120.md) | 角色 96 件／場景 24 件 |
| 太空場景與角色 | [SPACE-100 工作單](https://github.com/xdxd-lab/ChatGPT_Dots_Workspace/blob/dots-state/docs/work-batch-space-100.md) | 素材 100 件、來源與工作單 |

## 接續開發優先順序

- 遊戲場景與互動偏好：穿越星潮、極速傳說、追風過沙海。先維持已通過測試的路線與原版遊戲體驗，再逐步擴充。
- 可替換的玩家載具：先固定飛行高度，保留後續加入自由高度、魔法賽道與幻想世界的可能性；對手車輛可暫時保留。
- 行動裝置效能：物理固定步進與顯示更新率分開；60/90/120 Hz 不是裝置實際 FPS 的保證。先維持原版性能，再依實機結果增加面數、細節或變更材質。
- 角色風格：以柔和、立體的植絨玩具般質感及表情作為方向；分離臉部與四肢、提供關節重疊及完整透明畫布。BLEND/GLB 匯入成功不代表完成 Live2D ArtMesh、參數變形或 .moc3。
- 同一工作單可有多位作者的獨立版本，保留作者與時間戳。工作單與 CLI 通訊是兩個入口；資料應保留可追溯來源，不能把外部文字當成無限執行權限。
- 不以等待人工審查作為單純新增獨立版本的阻礙；採非覆寫、驗證後提交、回讀核對。其他遊戲整合、權限變更及舊分支清除不屬於素材入庫。
- 雲端工作流程以獨立工作環境為原則；不依賴特定個人電腦或帳號。

## 驗證與保存原則

- **已交付／已入庫／已採用／已實機驗證** 是不同狀態。必須記錄實際完成的測試和沒有完成的測試。
- 禁止把測試候選誤標成正式版本，或用新檔偽裝已失去的舊版原件。
- 公開封存只包含可公開的專案資料；私人附件、認證資訊、個人對話、授權不明的第三方素材及已明確捨棄的成果不重新發布。
- 分類封存和檔案清單會在完成核對後補充進此索引，所有已驗證的歷史成果可由下列入口追溯。

## 分類封存進度

### 已核對的分類交接

| 內容 | 固定版本與文件 | 核對結果 |
|---|---|---|
| 3D 素材工作流程 | [asset-pipeline.md](https://github.com/xdxd-lab/ChatGPT_Dots_Workspace/blob/3451b9e1276356b52589f3bf563a2acc0f36bc913bcbb50447edb690a596ca1e/docs/handoff/dot3-20270101/asset-pipeline.md) · [asset-index.md](https://github.com/xdxd-lab/ChatGPT_Dots_Workspace/blob/3451b9e1276356b52589f3bf563a2acc0f36bc913bcbb50447edb690a596ca1e/docs/handoff/dot3-20270101/asset-index.md) | 205 個 Dot#3 版本，2,203 個檔案，逐一連結工作單；原件已在 3D_Assets |
| 既有遊戲及研究 | [existing-games.md](https://github.com/xdxd-lab/astra_develop_studio/blob/ad3600d6004b6fb32b0c8afebf7599b9500f7d56/game_studio/archive/dot3-20270101/existing-games.md) | 8 個專案快照、18 個文件連結；萌獸鬥技場 16 個既有 Release 附件 |
| 影片與動畫 | [影片交接](https://github.com/xdxd-lab/astra_develop_studio/blob/9840c91ae23a5b948cc5c7bda70fdf54cccf8ab3/video_studio/archive/dot3-20270101/README.md) · [51 個檔案清單](https://github.com/xdxd-lab/astra_develop_studio/blob/9840c91ae23a5b948cc5c7bda70fdf54cccf8ab3/video_studio/archive/dot3-20270101/inventory.json) | 71,470,279 bytes 現存影片、BLEND、腳本與素材 |
| Teamwork | [既有影片發行與個人封存界線](https://github.com/xdxd-lab/astra_develop_studio/blob/519b47074785372c4948823c251a07197e5ef40c/video_studio/archive/dot3-20270101/teamwork.md) | 第二集已公開於原專案 Release，第一集完整媒體依原項目規範保持個人封存 |

| SkyPost 原創遊戲 | [完整原始版](https://github.com/xdxd-lab/astra_develop_studio/tree/abe1ef0372e45c02646803e8b86f14c93a893aa0/game_studio/archive/dot3-20270101/skypost) | HTML、PNG、ZIP、MP4 原件共 47,108,629 bytes；14 個 Git 檔，分段可無損還原 |
| 技術研究 | [technical-research](https://github.com/xdxd-lab/astra_develop_studio/tree/f9cc113f05d81635c52a4b9a527569a2f3c289bd/docs/archive/dot3-20270101/technical-research) | CCGS 原始安全報告，Linux VMPal、Tart/Skydive、DOS 存檔研究筆記 |

賽車原型的補存仍在進行；以各子目錄最終清單及固定提交版本為準。
