# 🚀 Inicio Rápido

Esta guía te llevará desde cero hasta tener tu bot funcionando en **menos de 10 minutos**.

## ⏱️ Pasos Rápidos

### 1️⃣ Instalar Node.js (si no lo tienes)

**Windows/Mac:**
Descarga desde [nodejs.org](https://nodejs.org/) (versión 18 o superior)

**Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2️⃣ Configurar el proyecto

```bash
cd telegram-bot
chmod +x setup.sh
./setup.sh
```

### 3️⃣ Obtener credenciales

**Bot de Telegram:**
1. Abre [@BotFather](https://t.me/botfather) en Telegram
2. Envía: `/newbot`
3. Dale un nombre y username a tu bot
4. Copia el token que te da

**Grupo de Telegram:**
1. Crea un grupo privado
2. Añade [@userinfobot](https://t.me/userinfobot)
3. Copia el Chat ID (empieza con `-100`)
4. Remueve @userinfobot
5. Añade tu bot al grupo y hazlo administrador con permisos de:
   - Añadir miembros
   - Banear usuarios
   - Crear links de invitación

**Mercado Pago:**
1. Ve a [developers.mercadopago.com](https://www.mercadopago.com.ar/developers/panel)
2. Crea una aplicación
3. Copia el **Access Token de Test** (para pruebas)

**MongoDB:**
1. Ve a [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Crea una cuenta gratis
3. Crea un cluster gratuito (512MB)
4. Configura un usuario y contraseña
5. Añade tu IP a la whitelist (`0.0.0.0/0` para desarrollo)
6. Copia el connection string

📖 **Guía completa:** Lee [MONGODB.md](MONGODB.md) para instrucciones detalladas

### 4️⃣ Configurar variables de entorno

Edita el archivo `.env`:

```env
TELEGRAM_BOT_TOKEN=tu_token_aqui
MERCADOPAGO_ACCESS_TOKEN=tu_access_token_aqui
TELEGRAM_GROUP_ID=-1001234567890
DATABASE_URL="mongodb+srv://user:pass@cluster.mongodb.net/telegram-bot?retryWrites=true&w=majority"
WEBHOOK_URL=https://tu-ngrok-url.ngrok.io
PORT=3000
```

### 5️⃣ Exponer tu servidor localmente (para desarrollo)

En una **nueva terminal**:

```bash
npx ngrok http 3000
```

Copia la URL que te da ngrok (ejemplo: `https://abc123.ngrok.io`) y ponla en `WEBHOOK_URL` del `.env`.

### 6️⃣ Iniciar el bot

```bash
npm run dev
```

¡Listo! 🎉

### 7️⃣ Probar el bot

1. Abre Telegram
2. Busca tu bot
3. Envía `/start`
4. Selecciona un plan
5. Paga con tarjetas de prueba de Mercado Pago

**Tarjeta de prueba aprobada:**
- Número: `4509 9535 6623 3704`
- CVV: `123`
- Fecha: Cualquier fecha futura

---

## 🧪 Testing Rápido

### Probar comando /start
Envía `/start` a tu bot en Telegram.

### Probar selección de plan
Presiona cualquier botón de plan.

### Probar verificación de pago (sin pagar)
1. Selecciona un plan
2. En la terminal, verás el `preferenceId`
3. Simula un pago aprobado:

```bash
# En otra terminal
curl -X POST http://localhost:3000/mercadopago \
  -H 'Content-Type: application/json' \
  -d '{
    "type": "payment",
    "data": {
      "id": "123456"
    }
  }'
```

---

## 📱 Flujo Completo

```
Usuario                Bot                 Mercado Pago
   |                    |                        |
   |----- /start ------>|                        |
   |<--- planes --------|                        |
   |                    |                        |
   |-- selecciona ----->|                        |
   |<--- link pago -----|--- crea link --------->|
   |                    |<------ link -----------|
   |                    |                        |
   |------------------- paga ------------------->|
   |                    |<---- webhook ----------|
   |<-- confirmación ---|                        |
   |                    |                        |
   |-- verificar ------>|                        |
   |<-- link grupo -----|                        |
```

---

## ✅ Checklist de Verificación

Antes de poner en producción, verifica:

- [ ] Bot responde a `/start`
- [ ] Se muestran los planes correctamente
- [ ] Se genera el link de pago
- [ ] El webhook recibe notificaciones
- [ ] Se confirma el pago automáticamente
- [ ] Se genera el link de invitación al grupo
- [ ] El usuario puede entrar al grupo
- [ ] El comando `/status` funciona

---

## 🚨 Problemas Comunes

### "Bot no responde"
- Verifica que el token sea correcto
- Asegúrate de ejecutar `npm run dev`

### "Link de pago no se genera"
- Verifica el Access Token de Mercado Pago
- Revisa los logs en la consola

### "Pago no se confirma"
- Verifica que ngrok esté ejecutándose
- Asegúrate de que `WEBHOOK_URL` en `.env` sea correcto
- Revisa los logs del webhook

### "No puedo entrar al grupo"
- Verifica que el bot sea administrador del grupo
- Verifica que el ID del grupo sea correcto

---

## 📚 Próximos Pasos

1. **Personaliza los mensajes** en `src/bot/handlers/`
2. **Ajusta los precios** en `src/config/index.ts`
3. **Cambia a producción** cuando estés listo:
   - Usa el Access Token de Producción de Mercado Pago
   - Despliega en un servidor real (Railway, Render, VPS)
   - Configura un dominio con HTTPS

---

## 📖 Documentación Completa

- [README.md](README.md) - Documentación completa
- [FAQ.md](FAQ.md) - Preguntas frecuentes
- [DEPLOYMENT.md](DEPLOYMENT.md) - Guías de deployment
- [COMMANDS.sh](COMMANDS.sh) - Comandos útiles

---

¡Disfruta tu bot! 🎉
