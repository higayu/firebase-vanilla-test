
## 認証が通らない
    ・ホスティング先のドメインが「承認済みドメイン」に追加されていない
    ・「npm run deploy:rules」をしていない（デプロイ前に必須です）

## スマホだけ認証が通らない
    ・.envの 「FIREBASE_AUTH_DOMAIN」 と 「FIREBASE_PROJECT_ID」が実際のホスティング先と違う
    ・.envの修正後に「npm run config」をしていない