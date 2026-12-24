const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
});

let cachedToken;
let tokenRequest;

async function getToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  if (!tokenRequest) {
    tokenRequest = (async () => {
      const credentials = Buffer.from(`${process.env.SOUNDCLOUD_CLIENT_ID}:${process.env.SOUNDCLOUD_CLIENT_SECRET}`).toString("base64");
      const response = await fetch("https://secure.soundcloud.com/oauth/token", {
        method: "POST",
        headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: "grant_type=client_credentials",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error("SoundCloud authentication failed");
      const data = await response.json();
      if (typeof data.access_token !== "string" || !data.access_token ||
          !Number.isFinite(data.expires_in) || data.expires_in <= 60) throw new Error("Invalid SoundCloud token");
      cachedToken = { value: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
      return cachedToken.value;
    })().finally(() => { tokenRequest = undefined; });
  }
  return tokenRequest;
}

function publicTrack(track) {
  if (typeof track?.title !== "string" || typeof track?.user?.username !== "string" ||
      typeof track?.permalink_url !== "string") return null;
  let url;
  try { url = new URL(track.permalink_url); } catch { return null; }
  if (url.protocol !== "https:" || url.hostname !== "soundcloud.com" || url.port || url.username || url.password) return null;
  return { title: track.title.slice(0, 200), artist: track.user.username.slice(0, 120), url: url.href };
}

export async function GET(request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() || "";
  if (query.length < 2 || query.length > 100) return json({ error: "invalid_query" }, 400);
  if (!process.env.SOUNDCLOUD_CLIENT_ID || !process.env.SOUNDCLOUD_CLIENT_SECRET) {
    return json({ error: "not_configured" }, 503);
  }
  try {
    const token = await getToken();
    const url = new URL("https://api.soundcloud.com/tracks");
    url.search = new URLSearchParams({ q: query, limit: "12", access: "playable", linked_partitioning: "true" }).toString();
    const response = await fetch(url, {
      headers: { Authorization: `OAuth ${token}`, Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 401) cachedToken = undefined;
    if (!response.ok) throw new Error("SoundCloud search failed");
    const data = await response.json();
    const tracks = Array.isArray(data) ? data : data?.collection;
    if (!Array.isArray(tracks)) throw new Error("Invalid SoundCloud response");
    return json({ tracks: tracks.map(publicTrack).filter(Boolean).slice(0, 12) });
  } catch {
    return json({ error: "unavailable" }, 502);
  }
}
