param([ValidateSet('Protect','Unprotect')][string]$Mode, [string]$PrivatePath)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security
if ($Mode -eq 'Protect') {
  if (Test-Path -LiteralPath $PrivatePath) { throw 'Private key already exists; refusing overwrite' }
  $inputText = [Console]::In.ReadToEnd().Trim()
  if ($inputText -notmatch '^[0-9a-f]{64}$') { throw 'Invalid private key input' }
  $bytes = [Text.Encoding]::UTF8.GetBytes($inputText)
  $protected = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
  $created = $false
  try {
    $stream = [IO.File]::Open($PrivatePath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
    $created = $true
    try { $stream.Write($protected, 0, $protected.Length) } finally { $stream.Dispose() }
    $acl = New-Object Security.AccessControl.FileSecurity
    $acl.SetAccessRuleProtection($true, $false)
    $sid = [Security.Principal.WindowsIdentity]::GetCurrent().User
    $rule = New-Object Security.AccessControl.FileSystemAccessRule($sid, 'FullControl', 'Allow')
    $acl.AddAccessRule($rule)
    # Use the .NET Framework API; inheriting PS7's module path must not make
    # Windows PowerShell 5.1 attempt to load the incompatible Security module.
    [IO.File]::SetAccessControl($PrivatePath, $acl)
  } catch { if ($created) { [IO.File]::Delete($PrivatePath) }; throw }
} else {
  $bytes = [IO.File]::ReadAllBytes($PrivatePath)
  $plain = [Security.Cryptography.ProtectedData]::Unprotect($bytes, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
  [Console]::Out.Write([Text.Encoding]::UTF8.GetString($plain))
}
