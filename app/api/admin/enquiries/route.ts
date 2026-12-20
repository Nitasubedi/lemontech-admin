export async function GET(request: Request) {
  const apiUrl = process.env.CONTACT_LIST_API_URL;
  const apiSecret = process.env.API_SECRET_KEY;
  if (!apiUrl) {
    return Response.json({ message: "CONTACT_LIST_API_URL is not set in .env.local" }, { status: 500 });
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (apiSecret) headers["X-API-Key"] = apiSecret;
  const cookie = request.headers.get("cookie");
  const auth = request.headers.get("authorization");
  if (cookie) headers.cookie = cookie;
  if (auth) headers.authorization = auth;

  try {
    const upstream = await fetch(apiUrl, { headers, cache: "no-store" });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
    });
  } catch (e) {
    const cause = (e as { cause?: { code?: string; message?: string } }).cause;
    return Response.json(
      { message: `Cannot reach ${apiUrl} (${cause?.code ?? cause?.message ?? "network error"})` },
      { status: 502 }
    );
  }
}