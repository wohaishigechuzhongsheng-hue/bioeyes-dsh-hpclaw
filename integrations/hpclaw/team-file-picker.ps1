param(
  [switch]$SelfTest,
  [switch]$Open,
  [string]$Path,
  [switch]$Files,
  [string]$InitialDirectory
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)

function Start-AssociatedPath {
  param([Parameter(Mandatory = $true)][string]$Target)
  if (-not (Test-Path -LiteralPath $Target)) { throw 'selected path does not exist' }
  $startInfo = New-Object System.Diagnostics.ProcessStartInfo
  $startInfo.FileName = $Target
  $startInfo.UseShellExecute = $true
  [void][System.Diagnostics.Process]::Start($startInfo)
}

if ($SelfTest) {
  Add-Type -AssemblyName System.Windows.Forms
  $folderDialog = New-Object System.Windows.Forms.FolderBrowserDialog
  $fileDialog = New-Object System.Windows.Forms.OpenFileDialog
  $fileDialog.Multiselect = $true
  $startInfo = New-Object System.Diagnostics.ProcessStartInfo
  $startInfo.FileName = $PSCommandPath
  $startInfo.UseShellExecute = $true
  if (-not $folderDialog -or -not $fileDialog -or -not $fileDialog.Multiselect -or -not $startInfo.UseShellExecute) {
    throw 'WinForms picker or shell-open handler unavailable'
  }
  $folderDialog.Dispose()
  $fileDialog.Dispose()
  [Console]::Out.WriteLine('PICKER_SELF_TEST_OK')
  exit 0
}
if ($Open) {
  if (-not $Path) { throw 'open path is required' }
  Start-AssociatedPath -Target $Path
  exit 0
}

Add-Type -AssemblyName System.Windows.Forms
if ($Files) {
  $dialog = New-Object System.Windows.Forms.OpenFileDialog
  $dialog.Multiselect = $true
  $dialog.CheckFileExists = $true
  $dialog.Title = '选择要添加到科研工作台的本机文件'
  if ($InitialDirectory -and (Test-Path -LiteralPath $InitialDirectory -PathType Container)) { $dialog.InitialDirectory = $InitialDirectory }
  try {
    if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
      $items = @($dialog.FileNames | ForEach-Object {
        $item = Get-Item -LiteralPath $_
        [ordered]@{ path = $item.FullName; name = $item.Name; size = [int64]$item.Length }
      })
      [Console]::Out.WriteLine((ConvertTo-Json -InputObject $items -Compress -Depth 3))
    }
  } finally { $dialog.Dispose() }
  exit 0
}

$folderDialog = New-Object System.Windows.Forms.FolderBrowserDialog
$folderDialog.RootFolder = [Environment+SpecialFolder]::MyComputer
$folderDialog.Description = '选择科研工作台可访问的本机目录'
$folderDialog.ShowNewFolderButton = $true
if ($InitialDirectory -and (Test-Path -LiteralPath $InitialDirectory -PathType Container)) { $folderDialog.SelectedPath = $InitialDirectory }
try {
  if ($folderDialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.WriteLine($folderDialog.SelectedPath) }
} finally { $folderDialog.Dispose() }
