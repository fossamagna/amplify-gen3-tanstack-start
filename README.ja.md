# amplify-gen3-tanstack-start

[English](README.md) | 日本語

[TanStack Start](https://tanstack.com/start) の SSR アプリを、新しい AWS Amplify（Amplify Gen 3, `aws amplifygen3`）にデプロイする最小構成のサンプルです。

## 構成

- TanStack Start + Vite。本番ビルド時のみ Nitro（`preset: 'node-server'`）で `.output/server/index.mjs` を生成します（`vite.config.ts`）。
- `src/routes/index.tsx` の loader がサーバー関数を呼び、レンダリング時刻・Node.js のバージョン・Lambda 上かどうかを表示します。
- `scripts/build-amplify.mjs` が Nitro の出力から `.amplify/` を作ります。静的ファイル（`.output/public`）は Amplify の static から返し、Nitro サーバーは `@aws-amplifygen3/adapter-nodejs` の `contributeServer` で compute としてパッケージします。
- `deployment-manifest.json` のルートは `scripts/manifest.mjs` が書きます。ルートは上から順に評価されます。

| ルート | 返す先 | 補足 |
| --- | --- | --- |
| `^/assets/.*$` | static | `Cache-Control: public, max-age=31536000, immutable`（Vite がファイル名にハッシュを付けるため） |
| `^/.*$` | static、無ければ compute | パスに対応する静的ファイルがあればそれを返し、無ければ Nitro がページを描画します |

`/assets/` ルートに `cacheControl` を指定しないと、Amplify の static は `Cache-Control: no-cache` で返します。

比較用に、ほかに 3 つの構成も出力できます（`npm run build:amplify -- --variant <名前>`）。

- `--variant split`: `/assets/` は static、それ以外はすべて compute に送る
- `--variant nitro`: `/assets/` も含めてすべて compute に送る（以前の、すべて Nitro が返す構成）
- `--variant headers`: 既定の構成の全パス用ルートに `x-static-edge` レスポンスヘッダーを付ける（Nuxt アダプタが `/**` の headers ルールから出力するのと同じ形）

`server/plugins/request-log.ts` は、サーバーに届いたリクエストを `[request] METHOD path?query` と出力する Nitro のランタイムプラグインです。Amplify では runtime ログ（`aws amplifygen3 logs get`）に出るので、キャッシュが Miss（`x-amplify-cache: Miss`）なのにログに出ないパスは、Lambda を通らずに static が返したことが分かります。

```jsonc
"deploy": {
  "install": "npm ci",
  "build": "npm run build && npm run build:amplify",
  "output_directory": ".amplify"
}
```

## 使い方

前提: Node.js 24 以上、`aws amplifygen3` を含む最新の AWS CLI v2、認証済みの AWS 認証情報。

```sh
npm ci
npm run dev                      # ローカル開発
npm run build && npm start       # Nitro の Node.js サーバーをローカルで起動
npm run build:amplify            # .amplify/ を作る（npm run build の後）
npm run emulate                  # ローカルのホスティングエミュレーターで .amplify/ を :8085 で配信
npm test                         # マニフェストのルートの単体テスト
aws amplifygen3 deploy           # preview 環境にデプロイ
npm run check:ssr -- <URL>       # SSR とアセット配信を確認
```

不要になったら `aws amplifygen3 app delete --app amplify-gen3-tanstack-start --yes` で削除してください。
