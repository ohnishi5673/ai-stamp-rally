# AIデジタルスタンプラリー 画像認識版

## 更新内容
- TensorFlow.js + MobileNetを利用したブラウザ内AI画像分類
- カメラの中央を撮影し、問題の答えとAI判定を照合
- 写真は端末内で処理し、サーバーへ送信・保存しない
- かわいい絵本調のホーム画面と子ども向けUI

## GitHub Pagesへの更新方法
1. RepositoryのCode画面で Add file → Upload files
2. このフォルダ内の index.html / style.css / app.js / README.md / hero.png をアップロード
3. 同名ファイルの置換を確認して Commit changes
4. 1〜3分待ち、公開ページを再読み込み

## 注意
- 初回AI判定時はインターネット経由でモデルを読み込みます。
- 汎用MobileNetモデルのため、包装・複数商品・暗い環境では誤判定があります。
- 商品を大きく、1種類だけ、明るい場所で中央に映してください。
- 本番展示で精度を上げるには、実際の売場画像でカスタム学習したTeachable Machine等への置換を推奨します。
