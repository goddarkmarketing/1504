$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$menu = Get-Content (Join-Path $root 'partials\site-mega-menu.html') -Raw -Encoding UTF8
$files = Get-ChildItem (Join-Path $root '*.html') -File

function Replace-MegaMenuBlock([string]$html, [string]$newMenu) {
  $pattern = '<div class="mega-menu"'
  $start = $html.IndexOf($pattern)
  if ($start -lt 0) { return $null }

  $depth = 0
  $i = $start
  $len = $html.Length
  while ($i -lt $len) {
    if ($i + 4 -le $len -and $html.Substring($i, 4) -eq '<div') {
      $depth++
      $i += 4
      continue
    }
    if ($i + 6 -le $len -and $html.Substring($i, 6) -eq '</div>') {
      $depth--
      $i += 6
      if ($depth -eq 0) {
        return $html.Substring(0, $start) + $newMenu.TrimEnd() + "`r`n" + $html.Substring($i)
      }
      continue
    }
    $i++
  }
  return $null
}

foreach ($file in $files) {
  $html = Get-Content $file.FullName -Raw -Encoding UTF8
  if ($html -notmatch 'mega-menu-trigger') { continue }
  $newHtml = Replace-MegaMenuBlock $html $menu
  if (-not $newHtml) {
    Write-Host "Skip (no match): $($file.Name)"
    continue
  }
  [System.IO.File]::WriteAllText($file.FullName, $newHtml, [System.Text.UTF8Encoding]::new($false))
  Write-Host "Patched: $($file.Name)"
}
