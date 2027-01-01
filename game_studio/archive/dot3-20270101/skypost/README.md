# 雲海郵差 · SKY POST（2026-12-23 原始成果封存）

本目錄保存當天已交付的原始位元組，並非重新開發版。完整工作室包含原始遊戲、素材、測試、開發手冊、75 個流程、49 份角色準則、69 份類型指南，ZIP 共 438 個檔案。封存時 ZIP CRC 全部通過，ZIP 內 game/SkyPost.html 的 SHA-256 與獨立 HTML 相同。分段原因是上傳連線的請求大小上限；分段不改變檔案任何位元組。

## 開始遊戲與還原

直接下載 [SkyPost.html](SkyPost.html)，以支援 JavaScript 的瀏覽器開啟。 [SkyPost.png](SkyPost.png) 是當日離線繪圖預覽。

取得本目錄完整內容後，在本目錄執行（不需要執行任何上游程式）：

```sh
cat parts/SkyPost-Studio.zip.part-* > SkyPost-Studio.zip
cat parts/SkyPost-Preview.mp4.part-* > SkyPost-Preview.mp4
sha256sum SkyPost-Studio.zip SkyPost-Preview.mp4 SkyPost.html SkyPost.png
unzip -t SkyPost-Studio.zip
```

macOS 可用 `shasum -a 256 ...`。比對下列原始雜湊再解壓，MP4 可直接播放。ZIP 內 README 有完整使用說明、來源及許可、流程工作室操作和重建方法。

| 檔案 | Bytes | SHA-256 |
|---|---:|---|
| SkyPost-Studio.zip | 15530830 | `ac7c41256ed42d23e88954438f036915cfb1ea9b9ee8125058fbd29fdc7976e2` |
| SkyPost-Preview.mp4 | 23474109 | `f367c1157c95d9d1ec6ab46077e8a112f09094fffef27c8215af8595eaab36a5` |
| SkyPost.html | 7293129 | `ac85d6fa03b7ca47de51edda356654508d90ab574109560e77a86c66fabee20e` |
| SkyPost.png | 810561 | `93eb79791392e0a1c4806b0f15ddae3e74886b448c0cdaa3a86a6d0fd0f67ed6` |

完整逐段大小及 Git blob SHA 見 [manifest.json](manifest.json)。

## 原始試作與 QA 結論
- 原創橘貓航空郵差遊戲：三條航線、12/14/16 金環、240 Hz 固定物理、鍵盤／滑鼠／觸控、多指衝刺、自動回正、俯衝與爬升、雷雲與海面碰撞、能量及連擊計分。單檔 HTML 全離線；本地成績儲存，無帳號及線上排行榜。不是完整空氣動力學模型。
- 上游 [CCGS v1.3.0](https://github.com/Donchitos/Claude-Code-Game-Studios/tree/abc0de79d6ceb0b5d7aa693945849b3937afbe6a) MIT 來源與許可保存在 ZIP。Three.js r160 MIT、Nunito/Noto 字型 SIL OFL，完整許可與原始程式在 ZIP；畫面原創生成與程序化，音訊由原試作程式合成。沒有安裝上游 hooks、聊天紀錄擷取、自動更新或 Git 自動操作。角色文件只是參考觀點，不代表同時運行 49 位代理。
- 2026-12-23 歷史 QA：靜置三航線未達標（5/4/4，符合預期）；搖桿、持續加速轉向、方向鍵三組都收齊 12/14/16。十二組模擬均符合預期。四個尺寸合成輸入測試通過，含多指取消、暫停、重試、下一關；儲存被拒時可用。九段 JavaScript 解析通過。
- 雲端瀏覽器當時無法連到測試頁；預覽 PNG 與 36 秒影片由遊戲程式離線生成；影片為合成操控、剪接與音效，非真人試玩。手機實際操作、直接開檔音訊、不同裝置 FPS、金環高度初見易讀性仍未實測。封存只驗證原始資料一致，沒有重跑歷史 QA。
- 續作優先順序：實機 Android/Safari/桌面直接開檔測試 → 真實觸控雙指與音訊 → 定位金環高度可讀性 → 保持240Hz模擬的低階硬體 FPS 與 LOD 測量。再逐步挑選工作室流程使用，沒有必要啟用所有 75 流程。先讀取原報告與[安全評估](../../../../docs/archive/dot3-20270101/technical-research/CCGS-v1.3.0-security-zh-TW.md)，審查腳本後才執行。
