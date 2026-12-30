@echo off
cd /d "%~dp0"
call npm test || goto fail
call npm run build || goto fail
git add -A
set "msg="
set /p "msg=Mokakda wenas kale? "
if not defined msg set "msg=update"
git commit -m "%msg%"
git push || goto fail
echo.
echo Yawwa. Host eka winadi kihipayakin aluth wei.
pause
exit /b 0
:fail
echo.
echo Waradiyi. Udin thiyena message eka balanna.
pause
exit /b 1
