@echo off
echo ========================================
echo 🚀 DEPLOY PARA HOSTGATOR - WINDOWS
echo ========================================

REM 1. Limpiar cache
echo 📦 Limpiando cache...
rd /s /q node_modules 2>nul
del package-lock.json 2>nul

REM 2. Instalar dependencias
echo 📦 Instalando dependencias...
call npm install

REM 3. Hacer build
echo 🏗️  Construyendo proyecto...
call npm run build:prod

REM 4. Verificar estructura
echo 🔍 Verificando estructura...
if not exist "build\index.html" (
    echo ❌ ERROR: No se genero index.html
    exit /b 1
)

if not exist "build\static\js\main.js" (
    echo ❌ ERROR: No se generaron archivos JS
    exit /b 1
)

REM 5. Crear carpeta de deploy
echo 📁 Creando estructura de deploy...
if exist "deploy_esemas" rd /s /q deploy_esemas
xcopy /E /I /Y build deploy_esemas

REM 6. Crear .htaccess
echo 📄 Creando .htaccess...
echo ^<IfModule mod_rewrite.c^> > deploy_esemas\.htaccess
echo   RewriteEngine On >> deploy_esemas\.htaccess
echo   RewriteBase / >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo   # Redirigir todo a HTTPS >> deploy_esemas\.htaccess
echo   RewriteCond %%{HTTPS} off >> deploy_esemas\.htaccess
echo   RewriteRule ^(.*^)$ https://%%{HTTP_HOST}/$1 [R=301,L] >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo   # Si la solicitud no es para un archivo existente >> deploy_esemas\.htaccess
echo   RewriteCond %%{REQUEST_FILENAME} !-f >> deploy_esemas\.htaccess
echo   RewriteCond %%{REQUEST_FILENAME} !-d >> deploy_esemas\.htaccess
echo   RewriteCond %%{REQUEST_FILENAME} !-l >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo   # Redirigir a index.html para React Router >> deploy_esemas\.htaccess
echo   RewriteRule ^(.*^)$ /index.html [L,QSA] >> deploy_esemas\.htaccess
echo ^</IfModule^> >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo # Cache para archivos estaticos >> deploy_esemas\.htaccess
echo ^<FilesMatch "\\.(js^|css^|png^|jpg^|jpeg^|gif^|ico^|svg^|mp3^|mp4^|woff^|woff2^|ttf^|eot^)$"^> >> deploy_esemas\.htaccess
echo   Header set Cache-Control "public, max-age=31536000, immutable" >> deploy_esemas\.htaccess
echo ^</FilesMatch^> >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo # Comprimir archivos >> deploy_esemas\.htaccess
echo ^<IfModule mod_deflate.c^> >> deploy_esemas\.htaccess
echo   AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json >> deploy_esemas\.htaccess
echo ^</IfModule^> >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo # Seguridad >> deploy_esemas\.htaccess
echo Header set X-Content-Type-Options "nosniff" >> deploy_esemas\.htaccess
echo Header set X-Frame-Options "DENY" >> deploy_esemas\.htaccess
echo Header set X-XSS-Protection "1; mode=block" >> deploy_esemas\.htaccess
echo Header set Referrer-Policy "strict-origin-when-cross-origin" >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo # MIME Types para archivos de audio >> deploy_esemas\.htaccess
echo AddType audio/mpeg .mp3 >> deploy_esemas\.htaccess
echo AddType audio/wav .wav >> deploy_esemas\.htaccess
echo AddType audio/ogg .ogg >> deploy_esemas\.htaccess
echo. >> deploy_esemas\.htaccess
echo # Evitar listado de directorios >> deploy_esemas\.htaccess
echo Options -Indexes >> deploy_esemas\.htaccess

REM 7. Mostrar estructura
echo 📁 ESTRUCTURA GENERADA:
dir deploy_esemas /B
echo.
dir deploy_esemas\static /B
echo.

REM 8. Instrucciones
echo ========================================
echo 🚀 INSTRUCCIONES PARA HOSTGATOR:
echo ========================================
echo.
echo 1. Accede a cPanel: https://esemasaccessible.com/cpanel
echo.
echo 2. Ve a "File Manager"
echo.
echo 3. Navega a public_html/
echo.
echo 4. BORRA TODO lo que hay ahí (haz backup primero)
echo.
echo 5. Sube TODO el contenido de la carpeta "deploy_esemas/"
echo    que esta en: %CD%\deploy_esemas
echo.
echo 6. Permisos (en File Manager):
echo    - Selecciona todas las CARPETAS
echo    - Click derecho ^> "Change Permissions"
echo    - Marca: 755
echo    - Selecciona todos los ARCHIVOS
echo    - Click derecho ^> "Change Permissions"
echo    - Marca: 644
echo.
echo 7. Accede a: https://esemasaccessible.com
echo.
echo 8. Si hay problemas, usa F12 en el navegador
echo    y revisa la consola.
echo.
echo ========================================
echo ✅ LISTO! Los archivos estan en: deploy_esemas\
echo ========================================

pause