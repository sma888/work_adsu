@echo off
setlocal
for /f "delims=" %%i in ('dir /b /ad "C:\Program Files\Eclipse Adoptium\jdk-17*" 2^>nul') do set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\%%i"
if not defined JAVA_HOME (
  echo JDK 17 not found. Install Eclipse Temurin 17.
  exit /b 1
)
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd /d "%~dp0"
call gradlew.bat bootRun
