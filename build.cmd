@echo off
setlocal
cd /d "%~dp0"
set "TOOLS=%CD%\.tools"
set "ANDROID_HOME=%TOOLS%\sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "ANDROID_USER_HOME=%TOOLS%\android"
set "GRADLE_USER_HOME=%TOOLS%\gradle"
set "TEMP=%TOOLS%\temp"
set "TMP=%TEMP%"
set "JAVA_HOME=%TOOLS%\jdk"
set "JAVA_TOOL_OPTIONS=-Duser.home=%TOOLS% -Djava.io.tmpdir=%TEMP%"
if not exist "%TEMP%" mkdir "%TEMP%"
if not exist "%JAVA_HOME%\bin\java.exe" (echo Missing .tools\jdk & exit /b 1)
if not exist "%TOOLS%\gradle-8.11.1\bin\gradle.bat" (echo Missing Gradle & exit /b 1)
if not exist "%ANDROID_HOME%\platforms\android-35\android.jar" (echo Missing SDK 35 & exit /b 1)
call "%TOOLS%\gradle-8.11.1\bin\gradle.bat" -p android --no-daemon :app:assembleDebug