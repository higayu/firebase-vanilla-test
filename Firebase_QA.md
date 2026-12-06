# Firebase Hosting・Google認証 トラブルシューティング Q&A

Firebase Hosting に公開したサイトで、Google ログインやアクセス権限に問題が発生した場合の確認手順です。

## 目次

- [1. Google認証が通らない](#1-google認証が通らない)
- [2. スマートフォンだけ認証が通らない](#2-スマートフォンだけ認証が通らない)
- [3. エラーメッセージについて](#3-エラーメッセージについて)
- [4. デプロイ前のチェックリスト](#4-デプロイ前のチェックリスト)

---

## 1. Google認証が通らない

### 原因①：承認済みドメインに登録されていない

Firebase Hosting の公開先ドメインが、Firebase Authentication の「承認済みドメイン」に登録されていない可能性があります。

**対処方法**

1. [Firebase Console](https://console.firebase.google.com/) を開く。
2. 対象のプロジェクトを選択する。
3. Authentication → Settings（設定）→ Authorized domains（承認済みドメイン）を開く。
4. 実際にアクセスしている公開先ドメインが登録されているか確認する。
5. 未登録の場合は追加する。

### 原因②：Firestore のセキュリティルールが反映されていない

ログイン後のユーザー情報の登録やデータ取得に失敗する場合は、Firestore のセキュリティルールを確認してください。

プロジェクトのルートディレクトリで以下を実行します。

```bash
npm run deploy:rules
```

### 注意：`npm run deploy` だけではルールが反映されない

このプロジェクトでは、Hosting のデプロイと Firestore のセキュリティルールのデプロイは別々の処理です。

| コマンド | 反映対象 |
| --- | --- |
| `npm run deploy` | Hosting の公開ファイル |
| `npm run deploy:rules` | Firestore のセキュリティルール |

`npm run deploy` だけを実行しても、Firestore のセキュリティルールは更新されません。サイトが正常に公開されても、ログイン後に `permission-denied: Missing or insufficient permissions.` が発生する場合があります。

**推奨する実行順序**

```bash
npm run config
npm run deploy:rules
npm run deploy
```

> このプロジェクトではルールの反映をデプロイ前の必須手順として扱います。ただし、Firestore のルールは Google 認証そのものではなく、データへのアクセス権限を制御するものです。

---

## 2. スマートフォンだけ認証が通らない

PCではログインできるにもかかわらず、スマートフォンではログインできない場合は、以下の設定を確認してください。

### 原因①：`.env` の設定が公開先と一致していない

確認する項目は以下の2つです。

| 設定項目 | 確認内容 |
| --- | --- |
| `FIREBASE_PROJECT_ID` | 対象の Firebase プロジェクト ID と一致しているか |
| `FIREBASE_AUTH_DOMAIN` | 認証に使用するドメインが正しく設定されているか |

**設定例**（公開先が `example-project.web.app` の場合）

```env
FIREBASE_PROJECT_ID=example-project
FIREBASE_AUTH_DOMAIN=example-project.web.app
```

※ 上記は Firebase Hosting の公開先と認証ドメインを同一にする構成の例です。実際のプロジェクトに合わせて変更してください。プロジェクト ID に `.web.app` は付けません。

### 原因②：`.env` の変更が反映されていない

`.env` を修正しただけでは、公開用の設定ファイルに反映されない場合があります。

修正後は必ず以下を実行してください。

```bash
npm run config
```

その後、セキュリティルールを反映し、Hosting を再デプロイします。

```bash
npm run config
npm run deploy:rules
npm run deploy
```

---

## 3. エラーメッセージについて

スマートフォンで次のエラーが表示される場合があります。

```text
Unable to process request due to missing initial state.
This may happen if browser sessionStorage is inaccessible
or accidentally cleared. Some specific scenarios are -
1) Using IDP-Initiated SAML SSO.
2) Using signInWithRedirect in a storage-partitioned browser environment.
```

### エラーの意味

認証処理に必要な初期状態を取得できなかったことを示しています。ブラウザのセッションストレージにアクセスできない場合や、リダイレクト認証時にストレージが分離される場合などに発生します。

### 優先して確認すること

1. 実際にアクセスしている Hosting のドメインを確認する。
2. `.env` の `FIREBASE_PROJECT_ID` と `FIREBASE_AUTH_DOMAIN` を確認する。
3. 承認済みドメインへの登録を確認する。
4. `npm run config` を実行する。
5. セキュリティルールを反映し、Hosting を再デプロイする。
6. スマートフォンで再度ログインを試す。

> このエラーだけでドメイン設定の不一致が原因だと断定することはできません。改善しない場合は、ブラウザのストレージ制限やリダイレクト認証の設定も確認してください。

---

## 4. デプロイ前のチェックリスト

- [ ] 対象の Firebase プロジェクトが正しい。
- [ ] Hosting の公開先が承認済みドメインに登録されている。
- [ ] `.env` の `FIREBASE_PROJECT_ID` が正しい。
- [ ] `.env` の `FIREBASE_AUTH_DOMAIN` が正しい。
- [ ] `npm run config` を実行した。
- [ ] `npm run deploy:rules` を実行した。
- [ ] `npm run deploy` を実行した。
- [ ] Hosting の公開だけでなく、Firestore のルールも反映したことを確認した。
- [ ] PCでGoogleログインを確認した。
- [ ] スマートフォンでGoogleログインを確認した。
- [ ] ログイン後のデータへのアクセスを確認した。

---

**補足：** `npm run config` と `npm run deploy:rules` は、このプロジェクトで定義されている npm スクリプトを前提としています。`npm run deploy` も今回指定されたプロジェクト固有のスクリプトを前提としています。実際の `package.json` は未確認です。他のプロジェクトではスクリプトの定義によって反映対象が異なります。
