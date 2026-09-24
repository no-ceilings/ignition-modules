@echo off

for %%F in (unsigned-modules\*.modl) do (
    set "filename=%%~nF"
    setlocal enabledelayedexpansion

    set "filename=!filename:.unsigned=!"

    java -jar module-signer.jar ^
        -keystore=no_ceilings_consulting_llc.jks ^
        -keystore-pwd=password ^
        -alias="no ceilings consulting, llc" ^
        -alias-pwd=password ^
        -chain=no_ceilings_consulting_llc.p7b ^
        -module-in="%%F" ^
        -module-out="signed-modules\!filename!.signed.modl"

    endlocal
)