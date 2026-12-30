/**
 * Zero-dependency browser ZIP Central Directory inspector & H5 bundle unpacker.
 *
 * - Reads real ZIP entries directly from ArrayBuffer (supports UTF-8 filenames).
 * - Detects:
 *     1. status: 'ok'       -> root contains index.html (extracts <title>, builds Blob URLs + virtual fetch shim)
 *     2. status: 'nested'   -> index.html is nested inside a subfolder (e.g. dist/index.html)
 *     3. status: 'missing'  -> valid ZIP, but contains no index.html (returns sample entry names found)
 *     4. status: 'invalid'  -> not a valid ZIP archive
 */

const MIME_MAP = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  mp4: 'video/mp4',
  webm: 'video/webm',
  wasm: 'application/wasm',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
  txt: 'text/plain; charset=utf-8',
};

function getMimeType(filename) {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return MIME_MAP[ext] || 'application/octet-stream';
}

function normalizePath(raw) {
  return raw.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
}

function isIgnoredEntry(name) {
  if (!name || name.endsWith('/')) return true;
  const parts = name.split('/');
  return (
    parts[0] === '__MACOSX' ||
    parts.some((p) => p === '.DS_Store' || p === 'Thumbs.db' || p.startsWith('._'))
  );
}

function findEocdOffset(view) {
  const minOffset = Math.max(0, view.byteLength - 65557);
  for (let i = view.byteLength - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      return i;
    }
  }
  return -1;
}

export async function inspectZipFile(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  const decoder = new TextDecoder('utf-8', { fatal: false });

  if (buf.byteLength < 22) {
    return { status: 'invalid', entries: [], fileCount: 0, totalBytes: file.size, buf, view, bytes };
  }

  const eocdOffset = findEocdOffset(view);
  if (eocdOffset < 0) {
    return { status: 'invalid', entries: [], fileCount: 0, totalBytes: file.size, buf, view, bytes };
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);

  if (cdOffset >= buf.byteLength) {
    return { status: 'invalid', entries: [], fileCount: 0, totalBytes: file.size, buf, view, bytes };
  }

  const entries = [];
  let pos = cdOffset;

  for (let i = 0; i < totalEntries && pos + 46 <= buf.byteLength; i++) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;

    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const uncompSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localHeaderOffset = view.getUint32(pos + 42, true);

    const rawName = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    const name = normalizePath(rawName);
    pos += 46 + nameLen + extraLen + commentLen;

    if (isIgnoredEntry(name)) continue;

    entries.push({
      name,
      method,
      compSize,
      uncompSize,
      localHeaderOffset,
    });
  }

  const rootIndex = entries.find((e) => e.name.toLowerCase() === 'index.html');
  if (rootIndex) {
    const hasScript = entries.some((e) => /\.(js|mjs|html)$/i.test(e.name));
    const hasMedia = entries.some((e) => /\.(png|jpg|jpeg|webp|svg|glb|gltf|mp3|wav|ogg)$/i.test(e.name));
    return {
      status: 'ok',
      rootIndex,
      entries,
      fileCount: entries.length,
      totalBytes: file.size,
      hasScript,
      hasMedia,
      buf,
      view,
      bytes,
    };
  }

  const nestedIndex = entries.find((e) => e.name.toLowerCase().endsWith('/index.html'));
  if (nestedIndex) {
    const slashIdx = nestedIndex.name.lastIndexOf('/');
    const folderName = nestedIndex.name.slice(0, slashIdx);
    return {
      status: 'nested',
      nestedPath: nestedIndex.name,
      folderName,
      entries,
      fileCount: entries.length,
      totalBytes: file.size,
      buf,
      view,
      bytes,
    };
  }

  return {
    status: 'missing',
    sampleFiles: entries.slice(0, 3).map((e) => e.name),
    entries,
    fileCount: entries.length,
    totalBytes: file.size,
    buf,
    view,
    bytes,
  };
}

async function extractEntryBytes(entry, view, bytes) {
  const lh = entry.localHeaderOffset;
  if (lh + 30 > bytes.byteLength || view.getUint32(lh, true) !== 0x04034b50) {
    throw new Error(`Invalid local header for ${entry.name}`);
  }
  const nameLen = view.getUint16(lh + 26, true);
  const extraLen = view.getUint16(lh + 28, true);
  const dataStart = lh + 30 + nameLen + extraLen;
  const compSlice = bytes.subarray(dataStart, dataStart + entry.compSize);

  if (entry.method === 0) {
    return compSlice.slice();
  }
  if (entry.method === 8 && typeof DecompressionStream !== 'undefined') {
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([compSlice]).stream().pipeThrough(ds);
    const outBuf = await new Response(stream).arrayBuffer();
    return new Uint8Array(outBuf);
  }
  throw new Error(`Unsupported compression method ${entry.method}`);
}

function resolveRelativePath(baseDir, ref) {
  const cleanRef = ref.split('#')[0].split('?')[0].trim();
  if (!cleanRef || /^(https?:|data:|blob:|mailto:|javascript:|\/\/)/i.test(cleanRef)) {
    return null;
  }
  const stack = baseDir ? baseDir.split('/').filter(Boolean) : [];
  for (const part of cleanRef.replace(/^\//, '').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return stack.join('/');
}

function extractHtmlTitle(html) {
  const match = html.slice(0, 24000).match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return '';
  return match[1].replace(/\s+/g, ' ').trim();
}

/**
 * Unpack a validated root-index H5 ZIP into live Blob URLs so it boots inside an iframe.
 * Also injects a lightweight virtual-FS fetch/XHR shim when sibling assets exist.
 * Returns { entryUrl, detectedTitle, revokeAll() }.
 */
export async function buildPlayablePreviewFromZip(inspection) {
  const { rootIndex, entries, view, bytes } = inspection;
  const createdUrls = [];
  const assetMap = new Map();
  const cssEntries = [];

  for (const entry of entries) {
    if (entry === rootIndex) continue;
    if (entry.name.toLowerCase().endsWith('.css')) {
      cssEntries.push(entry);
      continue;
    }
    try {
      const raw = await extractEntryBytes(entry, view, bytes);
      const url = URL.createObjectURL(new Blob([raw], { type: getMimeType(entry.name) }));
      createdUrls.push(url);
      assetMap.set(entry.name, url);
      assetMap.set(entry.name.toLowerCase(), url);
    } catch {
      // Skip optional unreadable asset
    }
  }

  const textDecoder = new TextDecoder('utf-8');
  for (const cssEntry of cssEntries) {
    try {
      const raw = await extractEntryBytes(cssEntry, view, bytes);
      let cssText = textDecoder.decode(raw);
      const baseDir = cssEntry.name.includes('/')
        ? cssEntry.name.slice(0, cssEntry.name.lastIndexOf('/'))
        : '';
      cssText = cssText.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (match, quote, ref) => {
        const resolved = resolveRelativePath(baseDir, ref);
        const mapped = resolved && (assetMap.get(resolved) || assetMap.get(resolved.toLowerCase()));
        return mapped ? `url(${quote}${mapped}${quote})` : match;
      });
      const url = URL.createObjectURL(new Blob([cssText], { type: 'text/css; charset=utf-8' }));
      createdUrls.push(url);
      assetMap.set(cssEntry.name, url);
      assetMap.set(cssEntry.name.toLowerCase(), url);
    } catch {
      // Skip unreadable CSS
    }
  }

  const htmlBytes = await extractEntryBytes(rootIndex, view, bytes);
  let html = textDecoder.decode(htmlBytes);
  const detectedTitle = extractHtmlTitle(html);

  if (assetMap.size > 0) {
    html = html.replace(
      /\b(src|href)\s*=\s*(['"])([^'"]+)\2/gi,
      (match, attr, quote, ref) => {
        const resolved = resolveRelativePath('', ref);
        const mapped = resolved && (assetMap.get(resolved) || assetMap.get(resolved.toLowerCase()));
        return mapped ? `${attr}=${quote}${mapped}${quote}` : match;
      }
    );

    // Inject virtual ZIP-FS fetch/XHR interceptor for dynamic relative asset fetches
    const lookupObj = Object.fromEntries(assetMap.entries());
    const shim = `<script>(function(){var M=${JSON.stringify(lookupObj)};function R(u){if(typeof u!=='string')return null;var c=u.split('#')[0].split('?')[0].replace(/^\\.\\//,'').replace(/^\\//,'');return M[c]||M[c.toLowerCase()]||null;}var F=window.fetch;if(F){window.fetch=function(i,o){var u=typeof i==='string'?i:(i&&i.url);var m=R(u);return m?F.call(this,m,o):F.call(this,i,o);};}var X=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(t,u){var m=R(u);return X.apply(this,[t,m||u].concat([].slice.call(arguments,2)));};})();<\/script>`;
    if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (tag) => `${tag}${shim}`);
    } else {
      html = `${shim}${html}`;
    }
  }

  const entryUrl = URL.createObjectURL(new Blob([html], { type: 'text/html; charset=utf-8' }));
  createdUrls.push(entryUrl);

  return {
    entryUrl,
    detectedTitle,
    revokeAll() {
      for (const u of createdUrls) {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      }
      createdUrls.length = 0;
    },
  };
}
