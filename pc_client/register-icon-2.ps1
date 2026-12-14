param (
    [Parameter(Mandatory=$true)]
    [string]$FilePath,
    [string]$ApiEndpoint = "http://localhost:5000/icons"
)

if (-Not (Test-Path $FilePath)) {
    Write-Error "Błąd: Plik '$FilePath' nie istnieje."
    exit 1
}

$Item = Get-Item $FilePath
$FullPath = $Item.FullName

# 1. Klasa C# do ekstrakcji ikon dla pozostałych plików
$IconExtractorCode = @"
using System;
using System.Runtime.InteropServices;
using System.Drawing;

public class IconExtractor {
    [StructLayout(LayoutKind.Sequential)]
    public struct SHFILEINFO {
        public IntPtr hIcon;
        public int iIcon;
        public uint dwAttributes;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)]
        public string szDisplayName;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 80)]
        public string szTypeName;
    };

    [DllImport("shell32.dll", CharSet = CharSet.Auto)]
    public static extern IntPtr SHGetFileInfo(string pszPath, uint dwFileAttributes, ref SHFILEINFO psfi, uint cbSizeFileInfo, uint uFlags);

    [DllImport("shell32.dll", CharSet = CharSet.Auto)]
    public static extern uint ExtractIconEx(string szFileName, int nIconIndex, out IntPtr phiconLarge, out IntPtr phiconSmall, uint nIcons);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool DestroyIcon(IntPtr handle);

    public static string GetBase64Icon(string path) {
        SHFILEINFO shinfo = new SHFILEINFO();
        IntPtr hImg = SHGetFileInfo(path, 0, ref shinfo, (uint)Marshal.SizeOf(shinfo), 0x100 | 0x0); 

        if (shinfo.hIcon != IntPtr.Zero) {
            string result = null;
            using (Icon icon = Icon.FromHandle(shinfo.hIcon))
            using (Bitmap bmp = icon.ToBitmap())
            using (System.IO.MemoryStream ms = new System.IO.MemoryStream()) {
                bmp.Save(ms, System.Drawing.Imaging.ImageFormat.Png);
                result = Convert.ToBase64String(ms.ToArray());
            }
            DestroyIcon(shinfo.hIcon);
            return result;
        }
        return null;
    }

    public static string GetBase64IconByIndex(string path, int index) {
        IntPtr hIconLarge = IntPtr.Zero;
        IntPtr hIconSmall = IntPtr.Zero;
        ExtractIconEx(path, index, out hIconLarge, out hIconSmall, 1);
        
        IntPtr hImg = hIconLarge != IntPtr.Zero ? hIconLarge : hIconSmall;
        string result = null;
        
        if (hImg != IntPtr.Zero) {
            using (Icon icon = Icon.FromHandle(hImg))
            using (Bitmap bmp = icon.ToBitmap())
            using (System.IO.MemoryStream ms = new System.IO.MemoryStream()) {
                bmp.Save(ms, System.Drawing.Imaging.ImageFormat.Png);
                result = Convert.ToBase64String(ms.ToArray());
            }
        }
        
        if (hIconLarge != IntPtr.Zero) DestroyIcon(hIconLarge);
        if (hIconSmall != IntPtr.Zero) DestroyIcon(hIconSmall);
        
        return result;
    }
}
"@

Add-Type -TypeDefinition $IconExtractorCode -ReferencedAssemblies System.Drawing

try {
    $Base64Icon = $null
    $MimeType = "image/png" # Domyślny format ikon (ekstrahowanych jako PNG)

    # Lista rozszerzeń uznawanych za pliki graficzne
    $ImageExtensions = @('.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.svg', '.ico')
    $Ext = $Item.Extension.ToLower()

    # --- KROK A: Jeśli to plik graficzny – wczytaj go bezpośrednio ---
    if ($Ext -in $ImageExtensions) {
        $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
        $Base64Icon = [System.Convert]::ToBase64String($Bytes)

        # Ustalenie odpowiedniego MIME Type
        $MimeType = switch ($Ext) {
            { $_ -in '.jpg', '.jpeg' } { 'image/jpeg' }
            '.gif'                      { 'image/gif' }
            '.bmp'                      { $MimeType = 'image/bmp' }
            '.webp'                     { 'image/webp' }
            '.svg'                      { 'image/svg+xml' }
            '.ico'                      { 'image/x-icon' }
            default                     { 'image/png' }
        }
    }
    # --- KROK B: Jeśli to skrót (.lnk/.url) ---
    elseif ($Ext -match '^\.(lnk|url)$') {
        $WshShell = New-Object -ComObject WScript.Shell
        $Shortcut = $WshShell.CreateShortcut($FullPath)
        
        $IconLoc = $Shortcut.IconLocation
        $Target = $Shortcut.TargetPath
        
        # Scenariusz B1: Niestandardowa ikona w skrócie
        if (-not [string]::IsNullOrWhiteSpace($IconLoc) -and $IconLoc -match '^(.*),(-?\d+)$') {
            $IconPath = [System.Environment]::ExpandEnvironmentVariables($matches[1].Trim())
            $Index = [int]$matches[2]
            
            if (Test-Path $IconPath) {
                $Base64Icon = [IconExtractor]::GetBase64IconByIndex($IconPath, $Index)
            }
        }
        
        # Scenariusz B2: Pobranie ikony pliku docelowego ze skrótu
        if (-not $Base64Icon -and $Target -and (Test-Path $Target)) {
            $TargetItem = Get-Item $Target
            # Jeśli plik docelowy skrótu też jest obrazem:
            if ($TargetItem.Extension.ToLower() -in $ImageExtensions) {
                $Bytes = [System.IO.File]::ReadAllBytes($Target)
                $Base64Icon = [System.Convert]::ToBase64String($Bytes)
                $MimeType = "image/$($TargetItem.Extension.TrimStart('.').ToLower())"
            } else {
                $Base64Icon = [IconExtractor]::GetBase64Icon($Target)
            }
        }

        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($Shortcut) | Out-Null
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($WshShell) | Out-Null
    }

    # --- KROK C: Zwykły plik (nie-graficzny) lub przypadek awaryjny ---
    if (-not $Base64Icon) {
        $Base64Icon = [IconExtractor]::GetBase64Icon($FullPath)
    }

    if (-not $Base64Icon) {
        Write-Error "Nie udało się przetworzyć pliku ani wyekstrahować ikony dla: $FullPath"
        exit 1
    }

    # Konstrukcja payloadu JSON
    $Body = @{
        name       = $Item.BaseName
        extension  = $Item.Extension
        path       = $FullPath
        iconBase64 = "data:$MimeType;base64,$Base64Icon" 
    } | ConvertTo-Json

    # Wysłanie requestu
    $Response = Invoke-RestMethod -Uri $ApiEndpoint -Method Post -Body $Body -ContentType "application/json"
    Write-Host "Sukces! $($Response | ConvertTo-Json -Compress)"

} catch {
    Write-Error "Wystąpił błąd: $_"
    exit 1
}