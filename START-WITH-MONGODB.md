# ⚡ Inicio Rápido con MongoDB

## 1. Configurar MongoDB Atlas (5 minutos)

### Crear cuenta y cluster
1. Ve a https://www.mongodb.com/cloud/atlas/register
2. Regístrate gratis
3. Crea un cluster (elige FREE tier M0)
4. Espera 2-3 minutos mientras se crea

### Configurar acceso
1. En "Database Access", crea un usuario:
   - Username: `telegram-bot`
   - Password: (genera una segura)
   - Role: `Atlas admin`

2. En "Network Access", añade tu IP:
   - Haz clic en "Add IP Address"
   - Selecciona "Allow access from anywhere" (0.0.0.0/0)
   - Esto es para desarrollo, en producción usa IPs específicas

### Obtener connection string
1. Haz clic en "Connect" en tu cluster
2. "Connect your application"
3. Driver: Node.js
4. Copia la URL (se ve así):

```
mongodb+srv://telegram-bot:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

5. Reemplaza `<password>` con tu contraseña real

## 2. Configurar el proyecto (2 minutos)

```bash
cd telegram-bot
npm install
```

## 3. Configurar .env

Crea archivo `.env` con:

```env
TELEGRAM_BOT_TOKEN=tu_bot_token
MERCADOPAGO_ACCESS_TOKEN=tu_mp_token
TELEGRAM_GROUP_ID=-1001234567890
DATABASE_URL="mongodb+srv://telegram-bot:tu_password@cluster0.xxxxx.mongodb.net/telegram-bot?retryWrites=true&w=majority"
WEBHOOK_URL=https://tu-ngrok-url.ngrok.io
PORT=3000
```

## 4. Inicializar base de datos

```bash
npx prisma generate
npx prisma db push
```

## 5. Ejecutar el bot

```bash
npm run dev
```

## ✅ Verificar que funciona

1. Abre Telegram
2. Busca tu bot
3. Envía `/start`
4. Deberías ver los planes de suscripción

## 🔍 Ver datos en MongoDB

```bash
npx prisma studio
```

Abre http://localhost:5555 en tu navegador.

## 🐛 Problemas comunes

### "Authentication failed"
- Verifica usuario y contraseña en MongoDB Atlas
- Asegúrate de no tener caracteres especiales sin escapar

### "IP not whitelisted"
- Ve a Network Access en MongoDB Atlas
- Añade 0.0.0.0/0

### "Connection timeout"
- Verifica tu internet
- Verifica que el cluster esté activo

## 📚 Documentación completa

- [MONGODB.md](MONGODB.md) - Guía completa de MongoDB
- [README.md](README.md) - Documentación general
- [QUICKSTART.md](QUICKSTART.md) - Inicio rápido completo
- [FAQ.md](FAQ.md) - Preguntas frecuentes

---

¡Listo! Tu bot está usando MongoDB 🎉
