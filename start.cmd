@echo off
rem Opens the Vibe UI local site on Windows. Double-click this file.
rem For checks only: set VIBE_UI_DRY=1 to print each command instead of running it.
setlocal disabledelayedexpansion
pushd "%~dp0"
if errorlevel 1 goto nofolder
if not exist "bin\vibe-ui.js" goto notextracted

where node >nul 2>nul
if errorlevel 1 goto needsetup
set "NODE_MAJOR="
for /f "delims=" %%v in ('node -p "String(parseInt(process.versions.node,10))" 2^>nul') do set "NODE_MAJOR=%%v"
if not defined NODE_MAJOR goto needsetup
if %NODE_MAJOR% LSS 18 goto needsetup

if "%VIBE_UI_DRY%"=="1" (
    echo would run: node bin/vibe-ui.js start
    set "CODE=0"
    goto done
)
echo Keep this window open while you use the site. Press Ctrl+C to stop it.
call node bin/vibe-ui.js start
set "CODE=%errorlevel%"
goto done

:needsetup
rem setup.cmd explains what is missing and offers to copy the skills only.
call ".\setup.cmd"
set "CODE=%errorlevel%"
popd
exit /b %CODE%

:notextracted
echo The other files are missing. If you opened this from inside a ZIP,
echo extract the whole ZIP first, then run start.cmd from the extracted folder.
set "CODE=1"
goto done

:nofolder
echo Could not open the folder that holds this file.
echo.
pause
exit /b 1

:done
popd
echo.
pause
exit /b %CODE%
