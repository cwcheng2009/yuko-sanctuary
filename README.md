# 幽湖 YŪKO

日本深山湖畔神社的互動 3D 舒心探索網站。

公開網站：https://cwcheng2009.github.io/yuko-sanctuary/

無須登入。手機與電腦皆可使用。

## 本機啟動

需要 Python 3，無須安裝套件或執行建置：

```sh
python3 -m http.server 8000 --directory dist
```

開啟 http://localhost:8000 。使用 WASD／方向鍵移動，拖曳環視；手機支援虛擬搖桿。

## 功能

- 神社、山林、湖畔與自然音景
- 白天熄燈，暮色時依序點燈，清晨依序熄燈
- 有鳥喙、尾羽與分層羽翼的林鳥，交替拍翅與滑翔
- 鹿群漫遊、吃草、互動、成長與本機持續紀錄
- 小舟登船、泛舟、停船及返航
- 六個可自由完成的舒心探索任務與旅程前後感受自評

此為放鬆探索體驗，非醫療或治療效果評估。鹿群與旅程紀錄儲存於個別瀏覽器，並非跨裝置同步。

## 驗證

```sh
node tests/living-world.mjs
node tests/deer-playback.mjs
node tests/journey.mjs
node tests/mirror.mjs
node tests/night-lighting.mjs
node tests/opening.mjs
```

## 專案結構

- `dist/`：可直接架設的網站與資產
- `docs/`：場景、互動及動作設計
- `tests/`：行為與模型檢查
- `tools/deer/`：鹿模型骨架與動作製作工具

已包含 ComfyUI Cloud 生成的一鏡到底無聲開場，支援略過與重播。

## 素材來源

請保留 `dist/credits.html`、`dist/three-LICENSE.txt` 與 `dist/assets/sika-motion-provenance.json` 的素材及改作標示。第三方素材依各自授權條款使用。本專案尚未另行指定整體開源授權。
