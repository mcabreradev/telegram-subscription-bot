# Guía de Deployment

## 🚀 Railway

### Paso 1: Preparar el proyecto

Añade un `Procfile` en la raíz del proyecto:

```
web: npm start
```

### Paso 2: Variables de entorno

En el dashboard de Railway, añade:

- `TELEGRAM_BOT_TOKEN`
- `MERCADOPAGO_ACCESS_TOKEN`
- `TELEGRAM_GROUP_ID`
- `DATABASE_URL` (tu connection string de MongoDB Atlas)
- `WEBHOOK_URL` (Railway te da una URL automática)

**Nota:** Railway no ofrece MongoDB gratis, usa MongoDB Atlas (ver [MONGODB.md](MONGODB.md))

### Paso 3: Deploy

```bash
railway login
railway init
railway up
```

---

## 🟦 Render

### render.yaml

```yaml
services:
  - type: web
    name: telegram-bot
    env: node
    buildCommand: npm install && npm run build && npx prisma generate
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: TELEGRAM_BOT_TOKEN
        sync: false
      - key: MERCADOPAGO_ACCESS_TOKEN
        sync: false
      - key: TELEGRAM_GROUP_ID
        sync: false
      - key: DATABASE_URL
        sync: false
```

**Nota:** Usa MongoDB Atlas para la base de datos (ver [MONGODB.md](MONGODB.md))

---

## ☁️ Heroku

### Paso 1: Instalar Heroku CLI

```bash
npm install -g heroku
heroku login
```

### Paso 2: Crear aplicación

```bash
heroku create telegram-bot-app
```

### Paso 3: Configurar variables

```bash
heroku config:set TELEGRAM_BOT_TOKEN=tu_token
heroku config:set MERCADOPAGO_ACCESS_TOKEN=tu_token
heroku config:set TELEGRAM_GROUP_ID=-1001234567890
```

### Paso 4: Deploy

```bash
git push heroku main
```

---

## 💧 DigitalOcean (VPS)

### Paso 1: Conectar al servidor

```bash
ssh root@tu-servidor-ip
```

### Paso 2: Instalar Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Paso 3: Clonar proyecto

```bash
cd /var/www
git clone tu-repositorio.git telegram-bot
cd telegram-bot
npm install
```

### Paso 4: Configurar variables

```bash
cp .env.example .env
nano .env
```

### Paso 5: Compilar y ejecutar

```bash
npm run build
npm install -g pm2
pm2 start dist/bot/index.js --name telegram-bot
pm2 save
pm2 startup
```

### Paso 6: Configurar nginx

```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/telegram-bot
```

Copia el contenido de `nginx.conf.example`.

```bash
sudo ln -s /etc/nginx/sites-available/telegram-bot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Paso 7: SSL con Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com
```

---

## 🐳 Docker

El proyecto incluye `docker-compose.yml` con MongoDB integrado.

### docker-compose.yml

```yaml
version: '3.8'

services:
  bot:
    build: .
    ports:
      - "3000:3000"
    environment:
      - TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}
      - MERCADOPAGO_ACCESS_TOKEN=${MERCADOPAGO_ACCESS_TOKEN}
      - TELEGRAM_GROUP_ID=${TELEGRAM_GROUP_ID}
      - DATABASE_URL=mongodb://mongo:27017/telegram-bot
      - WEBHOOK_URL=${WEBHOOK_URL}
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:7.0
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

### Ejecutar

```bash
docker-compose up -d
```

### Ver logs

```bash
docker-compose logs -f bot
```

### Detener

```bash
docker-compose down
```

---

## 📦 Vercel (Solo webhooks, no el bot completo)

Vercel no soporta procesos long-running, pero puedes usar serverless functions para webhooks:

### api/mercadopago.ts

```typescript
import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Tu lógica de webhook aquí
  
  res.status(200).json({ success: true })
}
```

---

## 🔄 Actualización en Producción

### Railway / Render / Heroku

```bash
git push origin main
```

El deploy se hace automáticamente.

### VPS con PM2

```bash
cd /var/www/telegram-bot
git pull origin main
npm install
npm run build
pm2 restart telegram-bot
```

---

## 📊 Monitoreo

### PM2 Plus (Dashboard)

```bash
pm2 plus
```

### Logs

```bash
# Railway
railway logs

# Render
render logs

# Heroku
heroku logs --tail

# VPS
pm2 logs telegram-bot
```

---

## 🔐 Configuración de Firewall (VPS)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

---

## 💾 Backup de Base de Datos

### MongoDB Atlas

MongoDB Atlas hace backups automáticos:
1. Ve a tu cluster en Atlas
2. Haz clic en "Backup"
3. Los snapshots se crean cada 24 horas

### MongoDB local

```bash
mongodump --uri="mongodb://localhost:27017/telegram-bot" --out=./backup-$(date +%Y%m%d)

mongorestore --uri="mongodb://localhost:27017/telegram-bot" ./backup-20240101
```
