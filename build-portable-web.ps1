# KetikKilat — Single-File Portable Offline HTML Bundler (< 300 KB, Zero External Dependencies)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$oldHtml = [System.IO.File]::ReadAllText("$root\ketik.html", [System.Text.Encoding]::UTF8)
$scriptStart = $oldHtml.IndexOf("  <script>`r`n(function(){")
if ($scriptStart -lt 0) { $scriptStart = $oldHtml.IndexOf("  <script>`n(function(){") }
if ($scriptStart -lt 0) { throw "Could not locate portable bundle script marker in ketik.html" }

$headAndBody = $oldHtml.Substring(0, $scriptStart)

# Upgrade branding, mobile virtual keyboard anti-occlusion CSS, and new PRD mode buttons in HTML shell
$headAndBody = $headAndBody.Replace(
  "<title>KetikCepat Pro — Studio Mengetik Berkelas</title>",
  "<title>KetikKilat — Aplikasi Latihan Ketik Cepat Premium</title>"
)
$headAndBody = $headAndBody.Replace(
  '<span class="brand-name">KetikCepat</span>',
  '<span class="brand-name">KetikKilat</span>'
)

if ($headAndBody -notmatch "mobile-kb-open") {
  $kbCss = @"
html.mobile-kb-open .topbar,
html.mobile-kb-open .footer,
html.mobile-kb-open .keyboard-dock { display: none !important; }
html.mobile-kb-open .app-shell { padding-top: 6px; gap: 8px; }
/* Mobile & HP Responsive */
"@
  $headAndBody = $headAndBody.Replace("/* Mobile & HP Responsive */", $kbCss)
}

if ($headAndBody -notmatch 'id="btn-lessons"') {
  $lessonsBtn = '<button class="icon-btn" id="btn-lessons" title="Kurikulum Mengetik 10 Jari &amp; Peta Jari (F-010)"><span class="btn-label">🎓 10 Jari</span></button>' + "`r`n        "
  $headAndBody = $headAndBody.Replace('<button class="icon-btn" id="btn-topics"', $lessonsBtn + '<button class="icon-btn" id="btn-topics"')
}

if ($headAndBody -notmatch 'data-mode="lessons"') {
  $oldModes = @"
        <button class="seg-btn active" data-mode="time">Waktu</button>
        <button class="seg-btn" data-mode="words">Kata</button>
        <button class="seg-btn" data-mode="topics">Topik 110+</button>
"@
  $newModes = @"
        <button class="seg-btn active" data-mode="time">Waktu</button>
        <button class="seg-btn" data-mode="words">Kata</button>
        <button class="seg-btn" data-mode="lessons" title="Kurikulum 10 Jari Terstruktur">🎓 10 Jari</button>
        <button class="seg-btn" data-mode="adaptive" title="Latih Tombol yang Sering Salah">🎯 Adaptif</button>
        <button class="seg-btn" data-mode="daily" title="Tantangan Harian Sama untuk Semua">📅 Harian</button>
        <button class="seg-btn" data-mode="topics">Topik 110+</button>
"@
  $headAndBody = $headAndBody.Replace($oldModes, $newModes)
}

$modules = @(
  "js/modules/storage.js",
  "js/engine/typing-engine.js",
  "js/themes/catalog.js",
  "js/modules/theme-studio.js",
  "js/modules/wordpacks.js",
  "js/modules/topics-100.js",
  "js/modules/lessons.js",
  "js/modules/sound-engine.js",
  "js/modules/analytics.js",
  "js/modules/keyboard-vis.js",
  "js/modules/settings-modal.js",
  "js/modules/download-hub.js",
  "js/app.js"
)

function Convert-EsmToPortable([string]$code) {
  $exported = New-Object System.Collections.Generic.List[string]

  # 1. Multi-line or single-line static imports: import { a, b } from './x.js';
  $code = [regex]::Replace($code, '(?ms)^\s*import\s*\{([^}]+)\}\s*from\s*[''"]([^''"]+)[''"]\s*;?', {
    param($m)
    $names = ($m.Groups[1].Value -replace '\s+', ' ').Trim()
    $spec = $m.Groups[2].Value
    return "const { $names } = await __req('$spec');"
  })

  # 2. Dynamic imports: import('./x.js') -> __req('./x.js')
  $code = [regex]::Replace($code, '\bimport\s*\(\s*([''"][^''"]+[''"])\s*\)', '__req($1)')

  # 3. Exported declarations
  $code = [regex]::Replace($code, '(?m)^\s*export\s+async\s+function\s+([A-Za-z0-9_$]+)', {
    param($m)
    $exported.Add($m.Groups[1].Value)
    return "async function $($m.Groups[1].Value)"
  })
  $code = [regex]::Replace($code, '(?m)^\s*export\s+function\s+([A-Za-z0-9_$]+)', {
    param($m)
    $exported.Add($m.Groups[1].Value)
    return "function $($m.Groups[1].Value)"
  })
  $code = [regex]::Replace($code, '(?m)^\s*export\s+class\s+([A-Za-z0-9_$]+)', {
    param($m)
    $exported.Add($m.Groups[1].Value)
    return "class $($m.Groups[1].Value)"
  })
  $code = [regex]::Replace($code, '(?m)^\s*export\s+const\s+([A-Za-z0-9_$]+)', {
    param($m)
    $exported.Add($m.Groups[1].Value)
    return "const $($m.Groups[1].Value)"
  })

  if ($exported.Count -gt 0) {
    $tail = ($exported | Select-Object -Unique | ForEach-Object { "exports.$_ = $_;" }) -join "`n"
    $code = $code.TrimEnd() + "`n" + $tail
  }
  # Escape </script> if any inside string literals
  $code = $code -replace '</script>', '<\/script>'
  return $code
}

$sb = [System.Text.StringBuilder]::new()
[void]$sb.Append($headAndBody)
[void]$sb.AppendLine("  <script>")
[void]$sb.AppendLine("(function(){")
[void]$sb.AppendLine("  const __defs = {")

for ($i = 0; $i -lt $modules.Count; $i++) {
  $rel = $modules[$i]
  $full = Join-Path $root ($rel -replace '/', '\')
  $raw = [System.IO.File]::ReadAllText($full, [System.Text.Encoding]::UTF8)
  $transformed = Convert-EsmToPortable $raw
  $keyEsc = $rel.Replace('/', '\/')
  $comma = if ($i -lt $modules.Count - 1) { "," } else { "" }
  [void]$sb.AppendLine("`"$keyEsc`": async function(__req, exports, __base) {")
  [void]$sb.AppendLine($transformed)
  [void]$sb.AppendLine("}$comma")
}

[void]$sb.AppendLine(@'
  };
  const __cache = {};
  function __resolve(base, rel) {
    if (!rel.startsWith('.')) return rel;
    const stack = base.split('/').slice(0, -1);
    for (const part of rel.split('/')) {
      if (part === '.' || !part) continue;
      if (part === '..') stack.pop();
      else stack.push(part);
    }
    return stack.join('/');
  }
  async function __require(rel, base) {
    const id = __resolve(base || 'js/app.js', rel);
    if (__cache[id]) return __cache[id];
    const fn = __defs[id];
    if (!fn) throw new Error('Missing bundled module: ' + id);
    const exports = {};
    const p = fn((r) => __require(r, id), exports, id).then(() => exports);
    __cache[id] = p;
    await p;
    __cache[id] = exports;
    return exports;
  }
  window.__KC_PORTABLE = true;
  function __boot() { __require('./app.js', 'js/app.js'); }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', __boot);
  else __boot();
})();
</script>
</body>
</html>
'@)

$outPath = "$root\ketik.html"
[System.IO.File]::WriteAllText($outPath, $sb.ToString(), [System.Text.UTF8Encoding]::new($false))
$kb = [math]::Round(([System.IO.FileInfo]$outPath).Length / 1024, 1)
Write-Output "Bundled ketik.html successfully: $kb KB (< 1 MB)"
