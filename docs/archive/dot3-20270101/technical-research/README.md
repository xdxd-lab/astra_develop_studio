# Dot#3 技術研究交接（2027-01-01）

這是歷史工作整理，不是新一輪執行或安全保證。

## VMPal Linux 0.1.19（2026-12-14）
- 從[官方 Linux 發行頁](https://vmpal.com/blog/changelogs-linux)取得 x86_64 AppImage，計算 SHA-256，內嵌簽章欄位為空；未獨立驗證發行者簽章。雜湊值未保存在目前可查檔案，不補造。
- 在獨立雲端、斷網隔離環境拆查與試跑。新設定下崩潰回報預設開啟；程式崩潰後產生準備傳往 watch.tableplus.com 的本機報告，未送出。嘗試開啟本機服務埠，但被隔離阻擋；通常安裝時開放的介面未確定。
- VMPal 檢查確認測試環境缺少 KVM，桌面無法正常啟動，未完成原訂的長時間虛擬機使用、網路監控。Linux 結果不能用來保證 macOS 安全。
- 建議下一步：獨立 Apple Silicon 測試機、空白帳號、不含專案與金鑰；先關閉崩潰回報、共享資料夾、剪貼簿。依序實測基礎 VM、資源消耗、網路目的地、關閉與卸載後行為。MCP/Fleet/遠端控制先不要開。參見[隱私政策](https://vmpal.com/privacy)、[Fleet 說明](https://vmpal.com/docs/remote-control/fleet)。無實機授權勿用正式主機。

## Tart / Skydive（2026-12-21）
當時檢視 Tart Apple Silicon macOS guest 與 Skydive macOS 26+ 需求。Tart 文件顯示 Tahoe guest 可建立，但 Skydive 的正式 VM 支援與實際操作未驗證。參考 [Tart 快速開始](https://tart.run/quick-start/)。
- 建議安全測試：乾淨測試 VM，先停用主機共享資料夾、剪貼簿，不導入正式專案或憑證。先驗證螢幕擷取能辨識 TextEdit，再以空白 TextEdit 測試 Accessibility 操作；不需先開麥克風。主機不可由代理私自啟動或變更。
- 兩者相容性、GPU/螢幕擷取/控制權限、帳號方案資格會改變，應在下次實測前重查，不因本文件而升級方案。

## DOS 遊戲存檔問題（2026-12）
《異域寶藏／邊境寶藏》啟動時顯示 Can't Locate Save Directory。實際解法（操作方回報）：
1. 先備份存檔與設定檔；檢查 TREASURE.CFG 內的兩個路徑。
2. 將已有的 C:\SAVE\*.* 存檔複製到設定檔原本指定的 TREASURE 路徑，遊戲即可找到目錄。
3. 另一個設定路徑可能屬於前作 Gateway，尚未驗證，不應隨便清除或改成同一目錄。
參考 [SSI 原版設定手冊（refcard）](https://www.mocagh.org/ssi/treasure-refcard.pdf)。此處不收錄第三方攻略全文／遊戲執行檔、存檔或受保護素材。清除瀏覽器資料或重裝前應先匯出備份。

## CCGS / SkyPost
詳見同一交接批次的 CCGS 靜態檢視與 SkyPost 工作室封存。安全評估與試作是兩個不同階段：先審查，再只移植文字與明確的手動工作流程，不直接啟用原工程自動執行 hooks。單一助理以不同角色觀點執行；不代表啟動所有角色代理。

## 交接原則
保留當時版本、SHA-256、來源與授權、已做/未做的 QA、原始檔/產物分別記錄；不得將無法實測之處寫成測試通過。外部專案的內容只能在明確授權範圍內採用，不帶入真帳號或私人資料。上述歷史查核不取代新版安全評估。
