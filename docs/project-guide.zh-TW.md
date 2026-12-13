# 穿越星潮｜Starlight Crossing

星門熄滅後，一束光帶著滑行器穿越浮岩，沿途把航道重新點亮。取材自既有「星辰衝浪」環視概念，這是獨立的電影式實驗，沒有改動遊戲。

## 時間軸
- 00:00–00:05 晶核點火。鏡頭靠近青色晶核，掠過弧形金屬滑軌。
- 00:05–00:24 穿越星門。鏡頭跟著滑行器加速，近處晶礦和門框快速掠過，遠方浮島只緩慢滑動。
- 配樂為本次合成的音階、泛音和風聲，不含外部錄音；字幕為繁體中文，無旁白。

## 檔案
- Starlight_Crossing_Master.mp4：合成成片。
- Starlight_Ignition.blend：點火段。120 幀，24 fps。
- Starlight_Crossing.blend：飛行段。456 幀，24 fps。
- Starlight_Stargate.glb：可單獨載入的星門，來源為同一個 Blender 3D 星門。約 4 萬三角面、6 個材質，中心設在原點；這是展示規格，未針對手機最佳化。動畫與影像光暈留在 Blender 專案，不在 GLB 內。
- Starlight_Crossing_Breakdown.jpg：造型、材質與幾何對照。

## 怎麼接著做
以 Blender 4.3.2 開啟。既有概念圖在檔內封裝；它是遠景平面，不是可環視的全 3D 場景。近中景可轉視角、重打光及換路線。飛行相機為 Flight Camera，滑行器母物件為 Surfer Rig，星門脈衝在 Activation keyframes｜main gate 材質。若移動鏡頭超出原航線，要重新檢查遠景邊界或換成環境球。

此版使用 Cycles CPU，FFmpeg 負責剪接、字幕與影音封裝。素材來自本次新建的 3D 與使用者既有生成圖，沒有引入第三方模型。

## 重現 1080p
在一個新的工作目錄，複製 source/blender 的兩個 BLEND 檔及 source/pipeline 內的腳本。安裝 Blender 4.3.2、FFmpeg（libx264、libass）和 Python 的 NumPy、SciPy；字幕使用繁中 Noto CJK。以下以 Bash 為例：

```bash
python3 score.py
TAG=crossing END=456 SCALE=100 SAMPLES=24 blender -b Starlight_Crossing.blend -t 8 -P render.py
TAG=first END=120 SCALE=100 SAMPLES=24 blender -b Starlight_Ignition.blend -t 8 -P render.py
bash master.sh
```

全景另用 `blender -b Starlight_Crossing.blend -t 4 -P pano_test.py`，再執行 `bash panorama_proof.sh` 及 `bash pano_sweep.sh`。封面腳本需 Pillow（後者也需 NumPy）。如果是在有不同字體安裝路徑的系統上，請修改海報、聯絡表中的 Noto 路徑。
