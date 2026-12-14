param (
    [Parameter(Mandatory=$true)]
    [string]$FilePath,
    [string]$ApiEndpoint = "http://localhost:5000/register-icon"
)

if (-Not (Test-Path $FilePath)) {
    Write-Error "Błąd: Plik '$FilePath' nie istnieje."
    exit 1
}

$Item = Get-Item $FilePath
$FullPath = $Item.FullName

# 1. Rozszerzona klasa C# - dodano wsparcie dla ekstrakcji po indeksie (dla niestandardowych ikon w skrótach)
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

    # 2. Logika rozwiązywania skrótów bez "strzałki"
    if ($Item.Extension -match '^\.(lnk|url)$') {
        $WshShell = New-Object -ComObject WScript.Shell
        $Shortcut = $WshShell.CreateShortcut($FullPath)
        
        $IconLoc = $Shortcut.IconLocation
        $Target = $Shortcut.TargetPath
        
        # Scenariusz A: Skrót ma przypisaną niestandardową ikonę (np. plik DLL i indeks)
        if (-not [string]::IsNullOrWhiteSpace($IconLoc) -and $IconLoc -match '^(.*),(-?\d+)$') {
            # Parsowanie zmiennych środowiskowych, np. %SystemRoot%
            $IconPath = [System.Environment]::ExpandEnvironmentVariables($matches[1].Trim())
            $Index = [int]$matches[2]
            
            if (Test-Path $IconPath) {
                $Base64Icon = [IconExtractor]::GetBase64IconByIndex($IconPath, $Index)
            }
        }
        
        # Scenariusz B: Zwykły skrót (pobieramy czystą ikonę prosto z pliku docelowego)
        if (-not $Base64Icon -and $Target -and (Test-Path $Target)) {
            $Base64Icon = [IconExtractor]::GetBase64Icon($Target)
        }

        # Czyszczenie obiektów COM
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($Shortcut) | Out-Null
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($WshShell) | Out-Null
    }

    # 3. Jeśli to nie jest skrót lub rozwiązanie skrótu się nie powiodło - pobierz standardowo
    if (-not $Base64Icon) {
        $Base64Icon = [IconExtractor]::GetBase64Icon($FullPath)
    }

    if (-not $Base64Icon) {
        Write-Error "Nie udało się wyekstrahować ikony dla pliku: $FullPath"
        exit 1
    }

    # 4. Konstrukcja payloadu JSON
    $Body = @{
        name       = $Item.BaseName  # Pobiera nazwę bez rozszerzenia
        extension  = $Item.Extension # Pobiera rozszerzenie (z kropką, np. '.exe')
        path       = $FullPath
        iconBase64 = "data:image/png;base64,$Base64Icon" 
    } | ConvertTo-Json

    # 5. Wysłanie requestu
    $Response = Invoke-RestMethod -Uri $ApiEndpoint -Method Post -Body $Body -ContentType "application/json"
    Write-Host "Sukces! $($Response | ConvertTo-Json -Compress)"

} catch {
    Write-Error "Wystąpił błąd: $_"
    exit 1
}