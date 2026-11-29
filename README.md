# Firebase Vanilla テスト

Node.js 22 など Firebase CLI が対応する Node.js と npm を準備してください。PowerShell でこのフォルダを開きます。

```powershell
npm install
npm run login
npm run setup
npm run dev
```

setup で Firebase Console に作成済みのテスト用プロジェクトを選び、エイリアスは default とします。http://localhost:5000 を開きます。Hosting の設定は同梱済みなので firebase init は不要です。

## SDK の設定
Firebase Console で Web アプリを登録し「script タグを使用する」を選択。firebaseConfig の値を public/js/firebase-config.js にコピーします。SDK バージョンも必要に応じて Console の表示に合わせてください。設定値は公開用 Web SDK のものだけを使用し、サービスアカウント秘密鍵は置かないでください。

## Firestore テスト（任意）
専用のテスト用 Firebase プロジェクトで Authentication の匿名ログインを有効にし、Firestore データベースを作成します。Firestore のルール画面に firestore-test.rules の内容を設定して公開します。このルールは既存アプリ用ではありません。既存ルールを上書きしないでください。Hosting のローカルエミュレータからも実際の Firebase Auth / Firestore に接続するため、通信・使用量が発生します。

画面で初期化 → 匿名ログイン → 保存 → 読み込み → 削除 → ログアウトを試します。匿名アカウントはログアウトしても自動削除されません。不要になったら Console から削除してください。

## 公開
```powershell
npm run deploy
```

表示された Hosting URL を開きます。公開対象は public のみ。ビルド不要です。Firestore ルールは deploy コマンドでは変更されません。

## 注意
SDK バージョンは固定した例です。実際の Firebase プロジェクトへの接続・デプロイは利用者の設定後に実施してください。
