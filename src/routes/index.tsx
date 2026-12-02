import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';

// サーバーでだけ実行される関数。SSR 時は loader から直接呼ばれる。
const getServerInfo = createServerFn().handler(() => ({
  renderedAt: new Date().toISOString(),
  nodeVersion: process.version,
  // Lambda（Lambda Web Functions）上で動いていればこれらの環境変数が入る
  lambda: Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.AWS_LAMBDA_HTTP_ENDPOINT),
}));

export const Route = createFileRoute('/')({
  loader: () => getServerInfo(),
  component: Home,
});

function Home() {
  const info = Route.useLoaderData();
  return (
    <main style={{ fontFamily: 'sans-serif', maxWidth: 640, margin: '2rem auto' }}>
      <h1>TanStack Start on AWS Amplify</h1>
      <ul>
        <li>
          renderedAt: <span data-ssr-marker="rendered-at">{info.renderedAt}</span>
        </li>
        <li>
          nodeVersion: <span data-ssr-marker="node-version">{info.nodeVersion}</span>
        </li>
        <li>
          lambda: <span data-ssr-marker="lambda">{String(info.lambda)}</span>
        </li>
      </ul>
    </main>
  );
}
