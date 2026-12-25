import Head from 'expo-router/head';

export default function NotFound() {
  return (
    <main className="missing">
      <Head><title>Page not found</title></Head>
      <h1>There is no page here</h1>
      <p>The address may be old or mistyped. Try <a href="/">the home page</a>.</p>
    </main>
  );
}
