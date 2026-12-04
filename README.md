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

## Google認証・許可ユーザー
Firebase Console の Authentication で Google を有効にし、匿名認証を無効にします。Firestore の allowed_users コレクションに、最初の管理者の Google 認証メールアドレス（完全一致）をドキュメントIDとして登録します。フィールドは enabled (boolean) = true、role (string) = admin。管理者のみ画面から一般ユーザーを追加できます。既存登録の変更・削除・管理者追加は Console から行います。無効化は enabled=false。

npm run deploy:rules でルールを公開し、npm run deploy で Hosting を公開します。既存ルールを置き換えるため対象プロジェクトを確認してください。ローカル Hosting から Google 認証する場合は Authentication の承認済みドメインに localhost を追加してください。Hosting のみのエミュレーターは実際の Authentication / Firestore に接続します。

Google認証自体は許可リスト外でも成立する場合がありますが、アプリからログアウトさせ、Firestoreルールでデータアクセスを拒否します。Authentication のユーザー一覧に残る場合があります。

## メニューと Cat
未認証時は Google ログインボタンのみ表示（エラー時はメッセージも表示）。認証・許可確認後に Cat/ へのリンクを表示。管理者のみユーザー管理を表示。Cat/ は直接アクセス時もクライアント側で許可を確認します。静的ファイルそのものは公開されるため、機密情報を配置しないでください。Firestore ルールは変更なし。
