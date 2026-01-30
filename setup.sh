#!/bin/bash

set -e

echo "🤖 Telegram Subscription Bot - Setup Script"
echo "==========================================="
echo ""

if [ ! -f ".env" ]; then
    echo "📝 Creando archivo .env..."
    cp .env.example .env
    echo "✅ Archivo .env creado"
    echo ""
    echo "⚠️  IMPORTANTE: Edita el archivo .env con tus credenciales antes de continuar"
    echo ""
    echo "Necesitas configurar:"
    echo "  - TELEGRAM_BOT_TOKEN (obtén de @BotFather)"
    echo "  - MERCADOPAGO_ACCESS_TOKEN (obtén de developers.mercadopago.com)"
    echo "  - TELEGRAM_GROUP_ID (obtén con @userinfobot)"
    echo "  - DATABASE_URL (connection string de MongoDB Atlas o local)"
    echo "  - WEBHOOK_URL (tu dominio público)"
    echo ""
    echo "📖 Para configurar MongoDB, lee MONGODB.md"
    echo ""
    read -p "¿Ya editaste el archivo .env? (s/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Ss]$ ]]; then
        echo "Por favor, edita .env y ejecuta este script nuevamente"
        exit 1
    fi
else
    echo "✅ Archivo .env ya existe"
fi

echo ""
echo "📦 Instalando dependencias..."
npm install

echo ""
echo "🗄️ Configurando base de datos..."
npx prisma generate
npx prisma db push

echo ""
echo "✅ ¡Configuración completada!"
echo ""
echo "Para ejecutar el bot en desarrollo:"
echo "  npm run dev"
echo ""
echo "Para compilar para producción:"
echo "  npm run build"
echo "  npm start"
echo ""
echo "Para ver la base de datos:"
echo "  npx prisma studio"
echo ""
