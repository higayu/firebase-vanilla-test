# Firebase Hosting — Vanilla JavaScript

HTML・CSS・JavaScript を public 内で直接編集します。ビルド不要です。
Node.js 22 以上を使用します。

## 初期設定 (PowerShell)

```powershell
Copy-Item .env.example .env
npm install
npm run login
npm run setup
```

.env に Firebase Console の Web アプリ設定を入力し、setup で同じプロジェクトを選択してください。

## 開発・公開

```powershell
npm run dev
npm run deploy
```

設定だけ生成: `npm run config`。開発起動前と Hosting の predeploy で自動生成します。
.env は public の外にあり公開されません。生成された Web SDK 設定は公開されるため秘密鍵は入れないでください。
既に Git 追跡済みの設定ファイルは `git rm --cached public/js/firebase-config.js` で追跡を解除してください。

匿名認証と Firestore のテストには専用テストプロジェクトで匿名認証を有効にし、Firestore を作成し、firestore-test.rules を確認して設定してください。既存ルールは上書きしないでください。Hosting のみのデプロイではルールは変更されません。ローカル Hosting からも実際の Auth / Firestore に接続します。
