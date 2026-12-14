param (
    [Parameter(Mandatory=$true)]
    [string]$FilePath,
    
    # URL twojego backendu (zmień odpowiednio port/endpoint)
    [string]$ApiEndpoint = "http://localhost:5000/register-icon"
)

# 1. Weryfikacja czy plik istnieje
if (-Not (Test-Path $FilePath)) {
    Write-Error "Błąd: Plik '$FilePath' nie istnieje."
    exit 1
}

# 2. Załadowanie biblioteki .NET do obsługi grafik
Add-Type -AssemblyName System.Drawing

try {
    # 3. Ekstrakcja podstawowych metadanych
    $Item = Get-Item $FilePath
    $FileName = $Item.Name
    $FullPath = $Item.FullName

    # 4. Wyciągnięcie ikony skojarzonej z plikiem (.exe, .lnk, .txt itp.)
    $Icon = [System.Drawing.Icon]::ExtractAssociatedIcon($FullPath)
    $Bitmap = $Icon.ToBitmap()

    # 5. Konwersja do Base64 (jako PNG dla zachowania przezroczystości)
    $MemoryStream = New-Object System.IO.MemoryStream
    $Bitmap.Save($MemoryStream, [System.Drawing.Imaging.ImageFormat]::Png)
    $ImageBytes = $MemoryStream.ToArray()
    $Base64Icon = [Convert]::ToBase64String($ImageBytes)

    # Czyszczenie pamięci obiektów GDI+
    $MemoryStream.Dispose()
    $Bitmap.Dispose()
    $Icon.Dispose()

    # 6. Konstrukcja payloadu JSON
    $Body = @{
        name       = $FileName
        path       = $FullPath
        # Format od razu gotowy do użycia w tagu <img src="..."> w Angularze
        iconBase64 = "data:image/png;base64,$Base64Icon" 
    } | ConvertTo-Json

    # 7. Wysłanie requestu do backendu Node.js
    Write-Host "Wysyłanie danych do $ApiEndpoint ..."
    $Response = Invoke-RestMethod -Uri $ApiEndpoint -Method Post -Body $Body -ContentType "application/json"

    Write-Host "Sukces! Odpowiedź serwera: $($Response | ConvertTo-Json -Compress)"

} catch {
    Write-Error "Wystąpił błąd podczas przetwarzania: $_"
    exit 1
}