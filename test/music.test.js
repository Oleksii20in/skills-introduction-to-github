import test from "node:test";
import assert from "node:assert/strict";

test("music search validates input, protects credentials, and reuses a token", async () => {
  const { GET } = await import("../api/music.js?test=search");
  const originalFetch = globalThis.fetch;
  const oldId = process.env.SOUNDCLOUD_CLIENT_ID;
  const oldSecret = process.env.SOUNDCLOUD_CLIENT_SECRET;
  let tokenRequests = 0;
  let searches = 0;
  try {
    delete process.env.SOUNDCLOUD_CLIENT_ID;
    delete process.env.SOUNDCLOUD_CLIENT_SECRET;
    assert.equal((await GET(new Request("http://localhost/api/music?q=x"))).status, 400);
    assert.equal((await GET(new Request("http://localhost/api/music?q=song"))).status, 503);
    process.env.SOUNDCLOUD_CLIENT_ID = "test-client";
    process.env.SOUNDCLOUD_CLIENT_SECRET = "test-secret";
    globalThis.fetch = async (url, options) => {
      if (String(url).includes("/oauth/token")) {
        tokenRequests++;
        assert.match(options.headers.Authorization, /^Basic /);
        return Response.json({ access_token: "mock-token", expires_in: 3600 });
      }
      searches++;
      assert.equal(options.headers.Authorization, "OAuth mock-token");
      assert.equal(new URL(url).searchParams.get("q"), "my song");
      return Response.json({ collection: [
        { title: "Song", user: { username: "Artist" }, permalink_url: "https://soundcloud.com/artist/song" },
        { title: "Unsafe", user: { username: "Artist" }, permalink_url: "https://evil.example/track" },
      ] });
    };
    const [one, two] = await Promise.all([
      GET(new Request("http://localhost/api/music?q=my%20song")),
      GET(new Request("http://localhost/api/music?q=my%20song")),
    ]);
    assert.deepEqual(await one.json(), { tracks: [{ title: "Song", artist: "Artist", url: "https://soundcloud.com/artist/song" }] });
    assert.equal(two.status, 200);
    assert.equal(tokenRequests, 1);
    assert.equal(searches, 2);
  } finally {
    globalThis.fetch = originalFetch;
    if (oldId === undefined) delete process.env.SOUNDCLOUD_CLIENT_ID; else process.env.SOUNDCLOUD_CLIENT_ID = oldId;
    if (oldSecret === undefined) delete process.env.SOUNDCLOUD_CLIENT_SECRET; else process.env.SOUNDCLOUD_CLIENT_SECRET = oldSecret;
  }
});

test("upstream failures are reported without exposing provider details", async () => {
  const { GET } = await import("../api/music.js?test=error");
  const originalFetch = globalThis.fetch;
  const oldId = process.env.SOUNDCLOUD_CLIENT_ID;
  const oldSecret = process.env.SOUNDCLOUD_CLIENT_SECRET;
  try {
    process.env.SOUNDCLOUD_CLIENT_ID = "test-client";
    process.env.SOUNDCLOUD_CLIENT_SECRET = "test-secret";
    globalThis.fetch = async () => new Response("private upstream error", { status: 401 });
    const response = await GET(new Request("http://localhost/api/music?q=song"));
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "unavailable" });
  } finally {
    globalThis.fetch = originalFetch;
    if (oldId === undefined) delete process.env.SOUNDCLOUD_CLIENT_ID; else process.env.SOUNDCLOUD_CLIENT_ID = oldId;
    if (oldSecret === undefined) delete process.env.SOUNDCLOUD_CLIENT_SECRET; else process.env.SOUNDCLOUD_CLIENT_SECRET = oldSecret;
  }
});
