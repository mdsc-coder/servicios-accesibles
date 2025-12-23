#!/bin/bash

# Script de despliegue para aplicación React accesible con CRA

echo "🚀 Iniciando despliegue de la aplicación accesible..."

# Construir la aplicación React
echo "📦 Construyendo la aplicación React..."
npm run build

# Verificar que la construcción fue exitosa
if [ ! -d "build" ]; then
    echo "❌ Error: La construcción de React falló"
    exit 1
fi

# Construir la imagen Docker
echo "🐳 Construyendo imagen Docker..."
docker build -t webtest .

# Verificar que la red existe
echo "🔗 Verificando red saltbox..."
if ! docker network ls | grep -q "saltbox"; then
    echo "❌ La red 'saltbox' no existe. Creándola..."
    docker network create saltbox
fi

# Desplegar con docker-compose
echo "🎯 Desplegando aplicación..."
docker-compose up -d

# Esperar a que el contenedor esté listo
sleep 5

# Verificar el estado
echo "✅ Verificando estado del contenedor..."
if docker ps | grep -q "webtest"; then
    echo "🎉 ¡Contenedor desplegado exitosamente!"
else
    echo "❌ Error: El contenedor no se está ejecutando"
    docker logs webtest
    exit 1
fi

echo "🌐 La aplicación estará disponible en: https://webtest.mdsc.uk"
echo "📊 Para ver los logs: docker logs webtest"
echo "🛑 Para detener: docker-compose down"