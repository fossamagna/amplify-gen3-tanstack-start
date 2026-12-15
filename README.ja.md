# amplify-gen3-tanstack-start

[English](README.md) | 日本語

[TanStack Start](https://tanstack.com/start) の SSR アプリを、新しい AWS Amplify（Amplify Gen 3, `aws amplifygen3`）にデプロイする最小構成のサンプルです。

## 構成

- TanStack Start + Vite。本番ビルド時のみ Nitro（`preset: 'node-server'`）で `.output/server/index.mjs` を生成します（`vite.config.ts`）。
- `src/routes/index.tsx` の loader がサーバー関数を呼び、レンダリング時刻・Node.js のバージョン・Lambda 上かどうかを表示します。
- `amplify.jsonc` は `aws amplifygen3 local init` が生成したものです。Nitro の出力を `@aws-amplifygen3/adapter-nodejs` でパッケージします。

```jsonc
"deploy": {
  "install": "npm ci",
  "build": "npm run build && npx @aws-amplifygen3/adapter-nodejs build .output --entrypoint server/index.mjs --no-trace",
  "output_directory": ".output/.amplify"
}
```

## 使い方

前提: Node.js 24 以上、`aws amplifygen3` を含む最新の AWS CLI v2、認証済みの AWS 認証情報。

```sh
npm ci
npm run dev                      # ローカル開発
npm run build && npm start       # Nitro の Node.js サーバーをローカルで起動
aws amplifygen3 deploy           # preview 環境にデプロイ
npm run check:ssr -- <URL>       # SSR とアセット配信を確認
```

不要になったら `aws amplifygen3 app delete --app amplify-gen3-tanstack-start --yes` で削除してください。
