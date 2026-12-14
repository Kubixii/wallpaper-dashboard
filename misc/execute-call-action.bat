@echo off
:: Sprawdzenie, czy podano ścieżkę jako parametr
if "%~1"=="" (
    echo Blad: Nie podano sciezki do pliku.
    timeout /t 3 >nul
    exit /b
)

:: Uruchomienie pliku domyślnym programem użytkownika
start "" "%~1"