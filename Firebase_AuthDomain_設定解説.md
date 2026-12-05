# Firebase Hosting と認証ドメインの設定について

## 1. 概要

Firebase の Web アプリ登録時に発行される認証ドメイン（authDomain）と、Firebase Hosting の公開ドメインは、標準では異なる場合がある。これは設定ミスではなく、Firebase の標準仕様である。

| 項目 | 設定値 |
|---|---|
| プロジェクトID | `test-html-33d90` |
| 標準の認証ドメイン | `test-html-33d90.firebaseapp.com` |
| Hosting ドメイン① | `test-html-33d90.web.app` |
| Hosting ドメイン② | `test-html-33d90.firebaseapp.com` |

両方の Hosting ドメインは同じプロジェクトに属する。プロジェクトIDの不一致ではなく、公開先と認証先のドメインの違いである。

## 2. スマートフォンで認証に失敗する原因

Safari や Chrome などでは、プライバシー保護のため、異なるサイト間のストレージアクセスが制限される場合がある。特に `signInWithRedirect()` による認証では、この制限の影響を受けることがある。

今回のエラー：

```text
Unable to process request due to missing initial state.
```

認証開始時の状態情報が取得できない場合に発生する。アプリ内ブラウザや sessionStorage の利用制限なども原因になり得る。

### 標準設定

```text
公開先：test-html-33d90.web.app
  ↓ 異なるドメイン
認証先：test-html-33d90.firebaseapp.com
```

### 修正後

```text
公開先：test-html-33d90.web.app
  ↓ 同一ドメイン
認証先：test-html-33d90.web.app
```

同一ドメインに統一することで、ドメイン間のストレージ制限に起因する問題を回避できる。ただし、今回のエラーの原因がこれだけであるとは確定していない。

## 3. なぜ自動的に一致しないのか

Firebase Authentication は Firebase Hosting 以外でも利用できる。Render、Vercel、Xserver、GitHub Pages、自宅サーバーなどでも利用可能であり、認証ドメインは公開先とは独立して設定できる。

## 4. 環境変数の修正

変更前：

```ini
FIREBASE_PROJECT_ID=test-html-33d90
FIREBASE_AUTH_DOMAIN=test-html-33d90.firebaseapp.com
```

変更後：

```ini
FIREBASE_PROJECT_ID=test-html-33d90
FIREBASE_AUTH_DOMAIN=test-html-33d90.web.app
```

`authDomain` は公開環境に合わせて変更可能である。APIキー、プロジェクトID、App ID、Storage Bucket などは同じ Firebase プロジェクトの設定を維持する。

## 5. Firebase Console の設定

[Authentication 設定画面](https://console.firebase.google.com/project/test-html-33d90/authentication/settings) の承認済みドメインに以下が登録されていることを確認する。

```text
test-html-33d90.web.app
test-html-33d90.firebaseapp.com
```

[Google Cloud Console の認証情報](https://console.cloud.google.com/apis/credentials?project=test-html-33d90) で、Firebase 認証に使用する OAuth 2.0 クライアントの承認済みリダイレクトURIに以下を追加する。

```text
https://test-html-33d90.web.app/__/auth/handler
```

既存の firebaseapp.com 側の URI は維持してよい。

## 6. 設定の反映とデプロイ

今回のプロジェクトでは、PowerShell で以下を実行する。

```powershell
npx firebase use test-html-33d90
npm run config
npx firebase deploy --only hosting --project test-html-33d90
```

デプロイ後、PCおよびスマートフォンの Safari・Chrome から Google ログインを確認する。

公開先：https://test-html-33d90.web.app/

## 7. 今後のプロジェクト作成時の注意点

- Firebase Hosting を利用する場合は、実際の公開ドメインと authDomain の一致を検討する。
- 認証の承認済みドメインと OAuth リダイレクトURIも併せて確認する。
- firebaseapp.com を公開先として使用する場合は、標準の認証ドメインでも同一ドメインになる。
- Firebase Hosting 以外では、公開ドメインを authDomain に指定するだけでは動作しない場合があるため、公式の対応手順を確認する。

## 8. まとめ

今回のドメインの違いは、Firebase の標準設定と公開環境の違いによるものであり、それ自体はプログラムのバグではない。認証エラーの解消については、設定変更後の実機確認が必要である。

## 参考資料

- [Firebase公式：リダイレクト認証のベストプラクティス](https://firebase.google.com/docs/auth/web/redirect-best-practices?hl=ja)
