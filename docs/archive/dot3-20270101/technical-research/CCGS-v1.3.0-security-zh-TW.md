# Claude Code Game Studios 安全檢查與 ChatGPT 相容性

**2026 年 12 月 23 日｜[Donchitos/Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios)｜[v1.3.0](https://github.com/Donchitos/Claude-Code-Game-Studios/releases/tag/v1.3.0)**

**建議先採用文字工作流程。** 靜態檢查未發現明顯竊取金鑰、偷偷上傳專案、安裝後門或建立系統常駐服務的程式碼。完整啟用的操作風險評為**中等**，原因是自動執行的腳本會使用帳號權限，部分流程還能安裝套件、執行測試和改動 Git 紀錄。若要試跑，請使用沒有私人憑證的獨立雲端工作區和專案副本。

## 會在什麼時候發生

| 時機 | 觀察與建議 |
| --- | --- |
| 在 Claude Code 信任並開啟專案 | [設定檔](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/settings.json#L178-L321)在 8 種事件上註冊了 15 個命令。另有狀態列腳本。預設權限模式是 `default`，有阻擋強制推送等規則。依 [Anthropic 說明](https://code.claude.com/docs/en/hooks#security-considerations)，命令式 hook 以使用者權限執行。無互動模式也要預先檢查設定。 |
| 背景查版本 | [啟動腳本](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/hooks/session-start.sh#L124-L135)會觸發[更新檢查](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/hooks/update-check.sh#L73-L164)。預設開啟，首次或快取過期時向 GitHub 公開 API 查詢最新版本，正常約每天最多一次。未見附送程式碼、貼圖或金鑰，也未見自動安裝更新。這與[貢獻者安全指引](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/SECURITY.md#L55-L65)要求先選擇加入的原則有落差。 |
| 貼圖製作遊戲原型 | [原型流程](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/skills/prototype/references/one-shot-1-card.md#L244-L260)會叫用[圖片儲存腳本](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/scripts/references-save.sh#L61-L141)，從當次 Claude Code 對話紀錄取出指定參考圖，保存到根目錄 `references/`。此處沒有上傳動作。[首次提交流程](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/skills/prototype/references/one-shot-3-handover.md#L73-L87)要求先取得同意，列出的提交路徑也未包含這個資料夾。日後整批加入檔案仍可能誤傳。 |
| 製作 3D 遊戲 | [Three.js 下載腳本](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/scripts/vendor-three.sh#L37-L107)使用固定版本 three 0.186.1 和 esbuild 0.28.2，透過 npm 安裝並執行打包工具。備用路徑從 jsDelivr 下載 JS，未見另外核對檔案雜湊。第三方程式碼請在隔離環境執行。 |
| 測試和截圖 | [測試工具](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/scripts/test-run.sh#L244-L301)可執行專案指定的測試命令。[網頁引擎設定流程](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/skills/setup-engine/references/web.md#L80-L90)會要求[截圖工具](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/scripts/page-shot.sh#L198-L219)開放本機檔案存取並使用軟體 WebGL。[Chromium 文件](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/swiftshader.md)提醒這種模式不適合來源不明的內容。 |
| 匯出原型 | [匯出腳本](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/scripts/one-shot-share.sh#L46-L64)會刪除並重建選定遊戲的 `dist/`。它排除特定工作檔，再複製其餘內容。請先備份手動放在輸出目錄的檔案，分享前檢查清單。 |

## 怎麼降低風險

1. **若使用 Claude Code，第一次開啟前**，將下方設定合併到根目錄的 `project.local.yaml`，可關閉背景查版。這項設定只控制查版本。
2. 私人參考圖請留在儲存庫外，或在根目錄的 `.git/info/exclude` 加入 `/references/`。若檔案已受 Git 追蹤，排除規則不會使它停止追蹤。推送前檢查 `git status --short` 和 `git diff --cached --name-only`。
3. 先用獨立雲端工作區測試。避開個人 SSH 金鑰、正式 API 金鑰、私人素材庫和正式儲存庫寫入權限。先審查安裝、建置與測試命令，再開啟相關功能。

```yaml
updates:
  check: false
```

## 在 ChatGPT 可以用到哪裡

- **手機或網頁的 ChatGPT 專案**可放入遊戲企劃、角色分工、驗收表和專案指示。貼上 GitHub 網址並不會自動啟動整套 Claude Code 工具。[OpenAI 專案說明](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)
- **ChatGPT 桌面版與 Codex CLI** 支援從 Claude Code 匯入偵測到的相容內容。桌面版使用「設定 → 匯入」，Codex CLI 使用 `/import`。建議從獨立副本選取必要內容，先略過自動執行腳本、權限設定和自動同步。[OpenAI 匯入說明](https://learn.chatgpt.com/docs/import)
- **為什麼需要調整**　[專案結構](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/README.md#L219-L225)包含 49 個角色定義、75 個工作流程與 3 個舊名稱。有 68 份 `SKILL.md` 內嵌呼叫 Claude 路徑下的 Bash 設定解析命令。[原型工作流程](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/skills/prototype/SKILL.md#L1-L12)另仰賴專用工具名稱與 npm、Git 權限。匯入後須確認路徑、權限、代理協作及截圖功能。可先移植設計審查、測試計畫、試玩回報三項文字流程。

## 掃描範圍與限制

- GitHub 的 `main` 與 `v1.3.0` 當時指向同一個[提交](https://github.com/Donchitos/Claude-Code-Game-Studios/commit/abc0de79d6ceb0b5d7aa693945849b3937afbe6a)。已依 Git 物件識別碼與大小核對 **794 個檔案**，合計 7,308,254 位元組。其中 674 份 Markdown、68 份 Shell 腳本，其餘涵蓋設定、網頁程式與範本。
- 全部檔案以規則掃描常見憑證、外連、持久化、混淆及要求繞過安全規則的文字。另檢閱主要執行路徑與相符片段。68 份 Shell 腳本均通過 `bash -n` 語法解析，此項只檢查語法。
- 在空白 Git 儲存庫只套用這份 [`.gitignore`](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.gitignore)，以 `git check-ignore` 確認工作階段紀錄與狀態檔會排除，`references/pasted-1.png` 及 `references/notes.md` 不會排除。
- 四份 Web 範本鎖定檔合計 112 組不同的套件名稱與版本。來源欄位都指向 npm 官方登錄站，且列有 SHA-512 完整性欄位。未下載核驗套件實體，亦未完成所有相依套件的即時漏洞比對。
- 掃描當時[專案安全頁面](https://github.com/Donchitos/Claude-Code-Game-Studios/security)未列出已公開的專案安全公告。未執行專案程式、安裝套件、監聽執行期流量或實測匯入。評估只適用於本次版本，無法排除未被規則辨識的問題。
