/* game/js/asset-config.js — remote asset base for split hosting.
 *
 * Owner decision 2026-10-26 ("Split it: Pages shell + GLBs on R2"):
 * GitHub Pages caps a published site at 1 GB; the full deploy set is
 * 6,052.0 MB (measured 2026-10-27). The Pages deploy now ships the
 * tools/deploy/build_pages.py --shell-only); every other .glb/.gltf
 * loads at runtime from the remote asset base below. Nothing is cut
 * from the game, only from the deploy.
 *
 * DECISION (wiring lane 2026-10-26, fixed 2026-10-27): R2 is the
 * remote base (primary candidate); the LOCAL URL is always the next
 * candidate, jsDelivr last. The local fallback is not optional:
 *  - In dev and CI the full repo is served locally; without it, every
 *    non-bundled model fetched from jsDelivr instead of disk, and the
 *    menu-touch e2e fight load timed out (PR #1152, run 40434489083).
 *  - On the Pages shell the local candidate 404s fast (non-bundled
 *    GLBs are not in the shell), so it costs nothing in production.
 *  - jsDelivr 403s every file over 20 MB — exactly the 176 files
 *    (5,914 MB) that are the whole problem — so it can never be a
 *    second base, only a last-resort fallback for small files.
 * One remote base = one manifest, one URL shape, one thing to
 * verify. The fallback costs one extra fetch attempt on failure.
 * GitHub Releases are NOT a candidate: verified live 2026-10-26, their
 * assets send no Access-Control-Allow-Origin header, so fetch() from
 * the game fails. Releases stay the store of record, never the CDN.
 *
 * ONE-LINE CONFIG: set REMOTE_BASE to the bucket's public URL and the
 * game loads remotely. Until then the placeholder below stays in place
 * and remoteBase is NOT ready — see isRemoteReady().
 *
 * Persistent caching (asset-cache.js): downloaded model bytes are
 * stored in the browser Cache API — same-origin AND remote-base
 * loads alike (the cache only stores buffers the game already
 * fetched; see asset-cache.js). Entries carry a 48 h freshness
 * bound, because model files are replaced in place at the same URL
 * when a rig is re-done. Before the 2026-11-01 load-times fix,
 * cross-origin loads were refused by the cache and re-downloaded
 * every session.
 */

import { verdictCandidate, allCandidatesFailed } from './texture-gate.js';
import { expectationForRepoPath } from './model-texture-expectations.js';

export const R2_PUBLIC_URL_PLACEHOLDER = '__WH_R2_PUBLIC_URL__';

/* LIVE since 2026-10-31 — owner no-card route (owner, 2026-10-31:
 * "just move on and do it in a way where we don't have to spend the
 * dollar right now"): the remote base is the PRIVATE Backblaze B2
 * bucket western-heart-assets, served publicly through the Cloudflare
 * Worker below. The Worker signs every request and sends
 * Access-Control-Allow-Origin: *, so the private bucket never needs a
 * public flip or a payment method. No trailing slash.
 * The remote model set (tools/deploy/r2-upload-manifest.json) is
 * uploaded to the bucket under repo-relative paths — the exact shape
 * resolveAssetCandidates() requests. Verified live 2026-10-31 before
 * this was pointed at it: test.txt, zen (29,237,496 B), rave /
 * kiko-tanaka.glb (92,208,012 B, full body), Doc Frank attire4
 * transformed (29,703,496 B) and cyborg-x (41,346,180 B) all return
 * HTTP 200 at exact byte sizes with the CORS header. */
export const ASSET_CONFIG = {
  remoteBase: 'https://western-heart-assets.mhvnsnt.workers.dev',
  jsdelivrBase: 'https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main',
};

/* Models bundled in the Pages shell deploy (tools/deploy/build_pages.py
 * --shell-only). build_pages.py reads THIS list out of this file at
 * deploy time, so this is the single source of truth — do not duplicate
 * it by hand anywhere else. Paths are repo-relative. */
export const SHELL_BUNDLED_MODELS = [
  'game/assets/models/demonio.glb', // 8.8 MB — canon fighter, play-verify pair
  'game/assets/models/pantera.glb', // 7.6 MB — play-verify pair
  // Piece 1 re-test Bug 4 (King Tyrant fight fails to load): his 26.7 MB
  // GLB was the ONLY one of the three re-test fighters with no
  // same-origin copy — Demonio/Pantera load from the shell, he loaded
  // only from the remote Worker (bucket copy is the older 25,643,940 B
  // build; repo file is 26,682,804 B), local Pages 404s, jsDelivr 403s
  // files over 20 MB. When the remote fetch stalled (>45 s watchdog),
  // the retry chain re-tried the identical failing fetch and dumped the
  // player to the menu, twice. Bundling him makes his load path the
  // same measured working path as Demonio's. 26.7 MB fits the 1 GiB
  // Pages cap (live tree 1,003,871,226 B + 26,682,804 B = 1,030,554,030 B).
  'game/assets/models/king-tyrant.glb', // 26.7 MB — King Tyrant fight model
  'game/assets/models/awa-pop.glb', // 0.4 MB
  'game/assets/models/baek.glb', // 0.4 MB
  // Milestone 1 core 8 (game/js/core-set.js): the FIGHT model of each fighter
  // (roster model / first attire), so every core pick loads on the shell
  // while the R2 base is still a placeholder. Over 25 MB is fine on
  // GitHub Pages (100 MB per-file cap); build_pages.py enforces that.
  'roster/bruno/attires/attire2/source/bruno-a2-sail-the-sea-rigged.glb',
  'roster/demonio/attires/attire1/model.glb',
  'roster/demonio/attires/winged-devil/model-rigged.glb',
  'roster/demonio/attires/human/model-rerig.glb',
  'roster/cyborg-x/attires/attire1/model-rigged.glb', // cyborgx fight model (cape-jones-attire1)
  'roster/burger/attires/attire1/model-rigged.glb',
  'roster/burger/attires/attire6/model.glb', // form: speed demon
  'roster/burger/attires/attire7/model.glb', // form: the mouth
  'roster/burger/attires/attire1/model.glb', // form: demon
  'roster/rahkasa/attires/attire1/model-rigged-textured.glb',
  'roster/deathfang/attires/attire1/model.glb',
  'roster/deathfang/attires/attire2/model.glb', // form: werewolf
  'roster/pantera/attires/leomon/model.glb', // select-pane attire 1
  'roster/dio/attires/attire1/source/dio-a1-jade-god-rigged.glb',
  // Doc Frank: the deployed select carries the FULL roster (owner reversal
  // 2026-10-29), and his default fight model (attire 1 transformed) is
  // 25.2 MB — jsDelivr 403s files over 20 MiB and the R2 base is parked,
  // so without bundling every Doc Frank fight fails model load on the
  // live build (404 lane, 2026-10-31).
  'roster/doc-frank/attires/attire1/post-transform/model-rigged.glb',
  // Snow Leopard routing fix (2026-11-02): these three repo files are
  // missing from the remote bucket (bucket 404, verified live) although
  // the R2 upload manifest lists them, so the game must load the repo
  // copy from the shell instead of depending on the bucket. Pantera
  // Snow Leopard (7.4 MB) loads today only via the jsDelivr fallback;
  // the two Yukihyo Tripo attires (32-33 MB each) fail outright
  // because jsDelivr 403s files over 20 MB. Bundling them makes the
  // shell 462 MB of models, still under the 1 GB Pages cap, and each
  // file is under the 100 MB per-file cap. Yukihyo attire 1 is NOT
  // bundled: its bucket copy returns 200, so it loads via remote.
  'roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb',
  'roster/yukihyo/attires/attire2/source/yukihyo-a2-bobcat-pride-rigged.glb',
  'roster/yukihyo/attires/attire3/source/yukihyo-a3-tiger-king-rigged.glb',
  // Ryusan white-glow fix (2026-12-31): the remote bucket copy of her
  // model is a stale textureless build (2,121,260 B, 0 images, 2 flat
  // pale materials) while the repo file is textured (3,268,096 B,
  // 7 images). Remote-first loading served the stale copy and she
  // rendered as a glowing white silhouette in-engine. Bundling her
  // (3.3 MB) makes the repo copy load local-first like Pantera.
  'roster/mina-ashido/attires/attire1/model-rerig.glb',
  // Rin next-character fix (2026-12-31): bucket has no rin-body-v2 copy
  // (404) and it was not bundled, so the shell loaded her only via the
  // jsDelivr last resort. Bundling (6.1 MB) makes repo copy local-first.
  'game/assets/models/rin-body-v2.glb',
];

export function isRemoteReady() {
  const b = ASSET_CONFIG.remoteBase;
  return typeof b === 'string' && b.length > 0 && b !== R2_PUBLIC_URL_PLACEHOLDER;
}

/* MODEL_URLS entries are relative to game/ ('assets/models/x.glb',
 * '../roster/...'); customization parts are repo-relative
 * ('customization/parts/...'). Map either form to its repo-relative
 * path so the remote base can serve it at <base>/<repo-path>. */
const REPO_TOPS = ['game/', 'customization/', 'roster/', 'packages/', 'teardown/', 'docs/'];
export function repoPathForModelUrl(url) {
  if (typeof url !== 'string') return url;
  let clean = url.split(/[?#]/, 1)[0];
  if (clean.startsWith('/')) clean = clean.slice(1);
  for (const top of REPO_TOPS) {
    if (clean === top.slice(0, -1) || clean.startsWith(top)) return clean;
  }
  const parts = ['game'];
  for (const seg of clean.split('/')) {
    if (seg === '' || seg === '.') continue;
    // '..' may pop 'game' itself: '../roster/...' is repo-root relative.
    if (seg === '..') { parts.pop(); continue; }
    parts.push(seg);
  }
  return parts.join('/');
}

function isModelUrl(url) {
  return typeof url === 'string' && /\.(glb|gltf)$/i.test(url.split(/[?#]/, 1)[0]);
}

/* Ordered fetch candidates for one MODEL_URLS entry. Local first for
 * bundled models (they ship in the shell); remote first otherwise,
 * then the local URL (dev/CI serve the full repo; on the Pages shell
 * it 404s fast), then jsDelivr as a last resort. Non-model URLs are
 * never rewritten — they ship in the shell. */
/* Bundled models OVER the Cloudflare Pages 25 MiB per-file cap
 * (26,214,400 B): the full build cannot carry them, so on that host the
 * local candidate is a guaranteed 404 (measured live 2026-12-21:
 * demonio attire1 28,793,068 B, king-tyrant, yukihyo a2/a3 all
 * Pages-404 / Worker-200). Remote-first there kills the 404; every
 * other host keeps its existing order (the GH Pages shell and dev
 * really do carry these files locally). */
export const OVER_CAP_REMOTE_FIRST = new Set([
  'roster/demonio/attires/attire1/model.glb', // 28,793,068 B
  'game/assets/models/king-tyrant.glb', // 26,682,804 B repo / 25,643,940 B bucket
  'roster/yukihyo/attires/attire2/source/yukihyo-a2-bobcat-pride-rigged.glb', // 33,257,868 B
  'roster/yukihyo/attires/attire3/source/yukihyo-a3-tiger-king-rigged.glb', // 32,100,272 B
  // Whole-roster gate 2026-12-21 (lane 2): these attire-1 models also
  // Pages-404 / Worker-200 on the full build (over cap or outside the
  // deploy closure); remote-first there, local order kept elsewhere.
  'roster/zen/attires/attire1/model-rigged.glb', // 29,237,496 B
  'roster/phantom/attires/attire1/model-rerig.glb',
  'roster/skull/attires/attire1/model-rerig.glb',
  'roster/sam-ur-a1/attires/attire1/model-rerig.glb',
  'roster/sakura/attires/attire1/model-rerig.glb',
  'roster/zui/attires/attire1/model-rigged.glb',
  'roster/kinpo/attires/attire1/model-intake.glb',
  'roster/awa-pop/attires/attire2/model-rigged.glb',
  'roster/nightwolf/attires/attire1/model-rigged.glb',
  'roster/michiko/attires/attire1/model-rigged.glb',
  'game/assets/models/torch-tripo-a1.glb',
  'roster/bruno/attires/attire2/source/bruno-a2-sail-the-sea-rigged.glb',
  'roster/yukihyo/attires/attire1/source/yukihyo-a1-rigged.glb',
  'roster/slice/attires/attire1/model-rigged.glb',
  'roster/dorowani/attires/attire1/source/dorowani-a1-crimson-cheeks-rigged.glb',
  'roster/kronos/attires/attire1/model-rerig.glb',
  'roster/ryuji-rock/attires/attire1/model-rigged.glb',
  'roster/buffalo-bill/attires/attire3/model-rigged.glb',
  'roster/vainabel/attires/attire1/model-rigged.glb',
  'roster/chordz/attires/attire1/model-rigged.glb',
  'roster/panda/attires/attire1/source/aotsuki-a1-rigged.glb',
  'roster/silvertongue/attires/attire1/model-rigged.glb',
]);

export function resolveAssetCandidates(url) {
  if (!isModelUrl(url)) return [url];
  const repoPath = repoPathForModelUrl(url);
  if (isFullSiteHost() && isRemoteReady() && OVER_CAP_REMOTE_FIRST.has(repoPath)) {
    return [`${ASSET_CONFIG.remoteBase}/${repoPath}`, url,
      `${ASSET_CONFIG.jsdelivrBase}/${repoPath}`];
  }
  // Bundled models still load local-first, but a build that trimmed one
  // out (itch caps, a sparse dev checkout) falls through to the remote
  // base instead of failing outright (select attire fix, 2026-11-01:
  // Pantera attire 1 'leomon' 404'd locally with no other candidate).
  if (SHELL_BUNDLED_MODELS.includes(repoPath)) {
    // Texture gate (2026-12-31): jsDelivr is ALWAYS a final candidate,
    // even for bundled models. Before this, [local, remote] made the
    // bucket the last candidate — and the old gate accepted the last
    // candidate unconditionally, which is how Ryusan's stale
    // textureless bucket copy could still win in a trimmed build.
    // Now a rejected bucket copy falls through to the repo file on
    // jsDelivr (<20 MB) or fails loud; it never renders white.
    return isRemoteReady()
      ? [url, `${ASSET_CONFIG.remoteBase}/${repoPath}`,
         `${ASSET_CONFIG.jsdelivrBase}/${repoPath}`]
      : [url, `${ASSET_CONFIG.jsdelivrBase}/${repoPath}`];
  }
  // Cloudflare Pages full build: the page's own copy first (see isFullSiteHost).
  if (isFullSiteHost()) {
    const full = [url];
    if (isRemoteReady()) full.push(`${ASSET_CONFIG.remoteBase}/${repoPath}`);
    full.push(`${ASSET_CONFIG.jsdelivrBase}/${repoPath}`);
    return full;
  }
  const out = [];
  if (isRemoteReady()) out.push(`${ASSET_CONFIG.remoteBase}/${repoPath}`);
  out.push(url);
  out.push(`${ASSET_CONFIG.jsdelivrBase}/${repoPath}`);
  return out;
}

/* 2026-11-06 (owner: "a free fix for my cap on my storage for game assets"): the full build on Cloudflare Pages
 * (tools/deploy/build_cf_pages.py -> https://western-heart.pages.dev, no 1 GB cap) carries every closure file
 * <= 25 MiB, so there a model's own page copy is tried FIRST (Cloudflare CDN), then the remote base, then jsDelivr
 * (files over 25 MiB 404 fast and fall through). The GitHub Pages shell keeps its order above unchanged. */
/* A model response must BE a model (2026-11-07): a GLB starts with the bytes 'glTF', a .gltf is JSON ('{' after any
 * whitespace / UTF-8 BOM). A host that answers a missing file with an HTML page and HTTP 200 (Cloudflare Pages' single-
 * page-app fallback before 404.html existed, a captive portal, a proxy error page) must count as a FAILED candidate:
 * never cached, never parsed, the next candidate tried. On 2026-11-07 the live Cloudflare build served index.html for
 * Demonio's 28.8 MB model (over its 25 MiB file limit); the loader cached it and the parse failed the whole fight load
 * ("Unexpected token '<', \"<!doctype \"... is not valid JSON"). */
export function looksLikeModel(buf) {
  if (!buf || buf.byteLength < 4) return false;
  const b = new Uint8Array(buf, 0, Math.min(64, buf.byteLength));
  if (b[0] === 0x67 && b[1] === 0x6C && b[2] === 0x54 && b[3] === 0x46) return true; // 'glTF'
  let i = 0;
  while (i < b.length && (b[i] === 0x20 || b[i] === 0x09 || b[i] === 0x0A || b[i] === 0x0D || b[i] === 0xEF || b[i] === 0xBB || b[i] === 0xBF)) i++;
  return i < b.length && b[i] === 0x7B; // '{' : .gltf JSON
}

export function isFullSiteHost(host) {
  const h = host != null ? host : (typeof location !== 'undefined' && location && location.hostname) || '';
  return /(^|\.)western-heart\.pages\.dev$/i.test(String(h));
}

/* Which host a candidate URL belongs to (logging / gate reports). */
export function candidateKind(cand) {
  if (typeof cand !== 'string') return 'unknown';
  if (ASSET_CONFIG.remoteBase && cand.startsWith(ASSET_CONFIG.remoteBase)) return 'remote-bucket';
  if (cand.startsWith(ASSET_CONFIG.jsdelivrBase)) return 'jsdelivr-repo';
  return 'local';
}

/* Fetch + parse one GLB through its candidates, in order, with a
 * GLTFLoader the caller owns. `base` resolves relative candidates
 * (e.g. the repo root for customization parts); omit it to leave
 * relative URLs page-relative, exactly as before.
 *
 * TEXTURE GATE (2026-12-31, permanent, all models): every candidate —
 * bucket, local, jsDelivr, first or last — must pass
 * texture-gate.js verdictCandidate() against the generated registry
 * expectation for its repo path (opts.expectation overrides, for
 * callers that know a key-level exemption). A textureless/partial
 * stale copy is rejected and the next candidate tried; if every
 * candidate fails, TextureGateError names them all. There is no
 * last-candidate free pass and no colour guessing: authored-flat /
 * donor / runtime-tinted models pass only via explicit registry
 * kinds. Shared by stages.js, customization-consumer.js and
 * weapons-inferno-field.js; assets.js runs the same verdict on its
 * cache+network path. opts: { expectation, label, fetchImpl, onReject } */
export async function loadGlbCandidates(loader, url, base, opts = {}) {
  const repoPath = repoPathForModelUrl(url);
  const expectation = opts.expectation !== undefined
    ? opts.expectation : expectationForRepoPath(repoPath);
  const label = opts.label || repoPath;
  const fetchImpl = opts.fetchImpl || fetch;
  const attempts = [];
  for (const cand of resolveAssetCandidates(url)) {
    const fetchUrl = /^https?:\/\//i.test(cand) || !base
      ? cand
      : new URL(cand, base).href;
    try {
      const res = await fetchImpl(fetchUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${fetchUrl}`);
      const buf = await res.arrayBuffer();
      if (!looksLikeModel(buf)) {
        throw new Error(`not a model (got ${res.headers && res.headers.get
          ? res.headers.get('content-type') || 'unknown type' : 'unknown type'}) for ${fetchUrl}`);
      }
      const gltf = await loader.parseAsync(buf, fetchUrl);
      const verdict = verdictCandidate(expectation, gltf, label);
      if (!verdict.accept) {
        const reason = `${verdict.reason} [${candidateKind(cand)} ${fetchUrl}]`;
        attempts.push({ candidate: fetchUrl, reason });
        if (opts.onReject) opts.onReject({ candidate: fetchUrl, verdict });
        else console.warn(`[WH][TEXTURE-GATE] rejected ${reason}`);
        continue;
      }
      if (expectation && expectation.bytes && buf.byteLength !== expectation.bytes) {
        // Divergent copy (e.g. bucket original vs packed repo file):
        // texture verdict passed, so it may serve — but never silently.
        console.warn(`[WH][TEXTURE-GATE] ${label}: divergent ${candidateKind(cand)} copy ` +
          `${buf.byteLength} B vs repo ${expectation.bytes} B (texture verdict: ${verdict.code})`);
      }
      return gltf;
    } catch (e) {
      attempts.push({ candidate: fetchUrl, reason: String((e && e.message) || e) });
    }
  }
  throw allCandidatesFailed(label, attempts);
}
