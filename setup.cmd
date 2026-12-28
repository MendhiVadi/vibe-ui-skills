@echo off
rem Vibe UI setup for Windows. Double-click this file.
rem For checks only: set VIBE_UI_DRY=1 to print each command instead of running it.
setlocal disabledelayedexpansion
pushd "%~dp0"
if errorlevel 1 goto nofolder
if not exist "bin\vibe-ui.js" goto notextracted

where node >nul 2>nul
if errorlevel 1 goto nonode
set "NODE_MAJOR="
for /f "delims=" %%v in ('node -p "String(parseInt(process.versions.node,10))" 2^>nul') do set "NODE_MAJOR=%%v"
if not defined NODE_MAJOR goto nonode
if %NODE_MAJOR% LSS 18 goto oldnode

if "%VIBE_UI_DRY%"=="1" (
    echo would run: node bin/vibe-ui.js setup
    set "CODE=0"
    goto done
)
call node bin/vibe-ui.js setup
set "CODE=%errorlevel%"
goto done

:nonode
echo Node.js 18 or newer is needed for the full app, and it was not found.
goto offer

:oldnode
echo Node.js 18 or newer is needed for the full app, and this computer has version %NODE_MAJOR%.

:offer
echo Get it from https://nodejs.org and then run this file again.
echo.
echo You can copy just the skills now, without Node.js.
echo Tools: claude, codex, antigravity, gemini, cursor, copilot, windsurf,
echo        opencode, cline, amp, goose, kiro, zed, agents

:ask
set "TOOL=claude"
set /p "TOOL=Type a tool name, or n to skip [claude]: "
set "KNOWN="
setlocal enabledelayedexpansion
for %%t in (n claude codex antigravity gemini cursor copilot windsurf opencode cline amp goose kiro zed agents) do if /i "!TOOL!"=="%%t" endlocal & set "KNOWN=%%t" & goto chosen
endlocal
echo That name is not in the list.
goto ask

:chosen
set "CODE=1"
if "%KNOWN%"=="n" goto done
if "%VIBE_UI_DRY%"=="1" (
    echo would run: powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 %KNOWN%
    set "CODE=0"
    goto done
)
powershell -NoProfile -ExecutionPolicy Bypass -File ".\install.ps1" %KNOWN%
set "CODE=%errorlevel%"
goto done

:notextracted
echo The other files are missing. If you opened this from inside a ZIP,
echo extract the whole ZIP first, then run setup.cmd from the extracted folder.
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
