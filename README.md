# 穿越星潮 · Astra Video Studio

一段 24 秒的星辰衝浪試作：晶核點火，滑行器沿著水晶浮岩與星光航道穿過星門。近中景是 Blender 3D；遠景取自既有星辰衝浪概念圖並封裝於專案。影片不依賴 Unity，也不是即時遊戲。

![《穿越星潮》封面](artwork/Starlight_Crossing_4K_Poster.jpg)

## 看成果

- [《穿越星潮》短片](release/Starlight_Crossing_Master.mp4)：兩個鏡頭，繁中字幕、原創合成音軌。
- [一張圖環顧星門](release/Starlight_360_Turn.mp4)：10 秒、原地旋轉的取景實驗。
- [4096 × 2048 球面全景](artwork/Starlight_360_equirectangular.jpg) · [八方向取景對照](artwork/Starlight_360_Viewfinder.jpg)。
- [獨立星門 GLB](artwork/starlight_stargate.glb)：40,272 個三角面、6 材質，Blender 回讀通過，未以手機遊戲為目標最佳化。

## 接手製作

1. 以 Blender 4.3.2 開啟 [點火特寫](source/blender/Starlight_Ignition.blend) 或 [飛行鏡頭](source/blender/Starlight_Crossing.blend)。概念圖已封裝，不必下載額外貼圖。
2. 調整 Flight Camera、Surfer Rig 或星門材質的發光關鍵影格。兩段各 120、456 幀，24 fps。
3. [專案說明](docs/project-guide.zh-TW.md) 記錄可編輯處、全景限制和重現方式。渲染、剪輯、字幕與合成音樂腳本在 [source/pipeline](source/pipeline/)。

固定觀景點可用一張球面圖左右、上下取景；沿航道飛行或繞到物件後方要用 3D。兩個成果是不同的實驗。4K 是封面的輸出像素尺寸，遠景仍是既有畫作，不代表全部素材原生 4K。

已開源或第三方材料的權利不因本倉庫而移轉；未另行授予整個倉庫通用授權。

## 舊作封存
[查看封存索引](archive/README.md)：沙漠光照、沙海行建築、《最後一束星光》。這些是舊版、另行保留以供接手評估。

## 新作：追風過沙海

[《追風過沙海》雙角色沙漠衝浪](projects/golden-wind/README.md)：布丁狗與北極熊的 48 秒短片、原創配樂與字幕、Blender 源檔。

## 遊戲原型與開發紀錄

[三款瀏覽器賽車原型的開發紀錄](docs/racing-game-prototypes.zh-TW.md)：整理《極速傳說》、《追風過沙海》與《穿越星潮》的可玩版本、測試範圍和下一版建議。與上方動畫短片分開。
