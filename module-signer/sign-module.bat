@echo on
setlocal enabledelayedexpansion

if not exist "signed-modules" mkdir "signed-modules"

for %%F in (unsigned-modules\*.modl) do (
    set "filename=%%~nF"
    set "filename=!filename:.unsigned=!"

    echo.
    echo ========================================
    echo Input:    %%F
    echo Filename: !filename!
    echo Output:   signed-modules\!filename!.signed.modl
    echo ========================================
    echo.

    java -jar module-signer.jar ^
        -keystore=no_ceilings_consulting_llc.jks ^
        -keystore-pwd=password ^
        -alias="no ceilings consulting, llc" ^
        -alias-pwd=password ^
        -chain=no_ceilings_consulting_llc.p7b ^
        -module-in="%%F" ^
        -module-out="signed-modules\!filename!.signed.modl"

    echo.
    echo Exit code: !ERRORLEVEL!

    if errorlevel 1 (
        echo.
        echo SIGNING FAILED FOR: %%F
        pause
        exit /b !ERRORLEVEL!
    )
)

echo.
echo All modules signed successfully.
pause