# Bot de Telegram con Suscripciones - Mercado Pago

Bot completo para gestionar suscripciones VIP en Telegram con pagos mediante Mercado Pago.

## 🚀 Características

- ✅ Múltiples planes de suscripción (Semanal, Mensual, Anual)
- 💳 Integración completa con Mercado Pago (links de pago)
- 🔐 Gestión automática de acceso a grupos privados
- 📊 Base de datos MongoDB con Prisma
- 🪝 Webhooks para confirmación automática de pagos
- 🎨 Interfaz amigable con botones inline

## 📋 Requisitos Previos

1. **Node.js** (versión 18 o superior)
2. **Cuenta de Mercado Pago** (para obtener el Access Token)
3. **Bot de Telegram** (obtener token de [@BotFather](https://t.me/botfather))
4. **Grupo de Telegram** (crear un grupo privado y añadir el bot como administrador)
5. **MongoDB** (MongoDB Atlas gratis o instancia local)
6. **Servidor con dominio público** (para recibir webhooks de Mercado Pago)

## 🛠️ Instalación

### 1. Clonar o descargar el proyecto

```bash
cd telegram-bot
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales:

```env
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
MERCADOPAGO_ACCESS_TOKEN=APP_USR-123456789-123456-abcdef123456-123456789

TELEGRAM_GROUP_ID=-1001234567890

DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/telegram-bot?retryWrites=true&w=majority"

WEBHOOK_URL=https://tu-dominio.com
PORT=3000
```

### 4. Configurar MongoDB

**Opción recomendada: MongoDB Atlas (Gratis)**

Lee la guía completa en [MONGODB.md](MONGODB.md) o sigue estos pasos rápidos:

1. Ve a [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Crea una cuenta y un cluster gratuito
3. Configura un usuario y contraseña
4. Añade tu IP a la whitelist
5. Copia el connection string y ponlo en `DATABASE_URL`

### 5. Configurar la base de datos

```bash
npx prisma generate
npx prisma db push
```

## 🔑 Obtener Credenciales

### Token del Bot de Telegram

1. Habla con [@BotFather](https://t.me/botfather)
2. Envía `/newbot`
3. Sigue las instrucciones
4. Copia el token que te proporciona

### ID del Grupo de Telegram

1. Añade el bot [@userinfobot](https://t.me/userinfobot) a tu grupo
2. Copia el ID del grupo (debe empezar con `-100`)
3. Remueve el bot del grupo

### Access Token de Mercado Pago

1. Ve a [developers.mercadopago.com](https://www.mercadopago.com.ar/developers/panel)
2. Crea una aplicación
3. Copia el **Access Token** (producción o test)

## 🚀 Ejecutar el Bot

### Modo desarrollo (con hot reload)

```bash
npm run dev
```

### Modo producción

```bash
npm run build
npm start
```

## 🌐 Configurar Webhook de Mercado Pago

Debes exponer tu servidor a internet y configurar el webhook. Opciones:

### Opción 1: Usar ngrok (para desarrollo)

```bash
ngrok http 3000
```

Copia la URL que te da ngrok y actualiza `WEBHOOK_URL` en `.env`.

### Opción 2: Servidor propio (producción)

1. Despliega en un servidor (VPS, Railway, Render, etc.)
2. Configura SSL/HTTPS
3. Actualiza `WEBHOOK_URL` con tu dominio

## 📱 Uso del Bot

### Comandos disponibles

- `/start` - Muestra los planes de suscripción
- `/status` - Verifica el estado de tu suscripción actual

### Flujo de usuario

1. Usuario envía `/start`
2. Bot muestra planes disponibles con botones
3. Usuario selecciona un plan
4. Bot genera link de pago de Mercado Pago
5. Usuario completa el pago
6. Usuario presiona "Verificar Pago"
7. Bot confirma el pago y envía link de invitación al grupo VIP

## 🔧 Configuración Avanzada

### Cambiar precios y planes

Edita `src/config/index.ts`:

```typescript
plans: {
  weekly: {
    name: 'VIP Semanal',
    price: 2970,  // Precio en centavos (29.70 ARS)
    duration: 7,   // Días
    description: 'Acceso VIP por 7 días'
  },
  // ...más planes
}
```

### Personalizar mensajes

Edita los archivos en `src/bot/handlers/`:

- `start.ts` - Mensaje de bienvenida
- `payment.ts` - Mensajes de pago y verificación

## 🗄️ Estructura de la Base de Datos (MongoDB)

### Collection: User (users)

- `_id` - ObjectId de MongoDB
- `telegramId` - ID de Telegram del usuario (String, único)
- `username` - Nombre de usuario
- `firstName` - Nombre
- `lastName` - Apellido

### Collection: Subscription (subscriptions)

- `_id` - ObjectId de MongoDB
- `userId` - Referencia a User (ObjectId)
- `plan` - Tipo de plan
- `amount` - Monto pagado
- `status` - Estado (pending, approved, rejected)
- `preferenceId` - ID de preferencia de Mercado Pago
- `paymentId` - ID de pago
- `expiresAt` - Fecha de expiración

## 🔐 Seguridad

- El bot valida todos los pagos mediante webhooks de Mercado Pago
- Los links de invitación al grupo expiran en 1 hora y tienen uso único
- Las suscripciones tienen fecha de expiración automática

## 🐛 Solución de Problemas

### El bot no responde

- Verifica que el token del bot sea correcto
- Asegúrate de que el bot esté ejecutándose (`npm run dev`)

### Los pagos no se confirman automáticamente

- Verifica que la URL del webhook sea accesible públicamente (con HTTPS)
- Revisa los logs del servidor para ver errores
- Verifica que el Access Token de Mercado Pago sea válido

### Los usuarios no pueden entrar al grupo

- Asegúrate de que el bot sea administrador del grupo
- Verifica que el ID del grupo sea correcto (debe empezar con `-100`)

## 📝 Comandos NPM

```bash
npm run dev      # Desarrollo con hot reload
npm run build    # Compilar TypeScript
npm start        # Ejecutar versión compilada
```

## 🔄 Actualizar Base de Datos

Si cambias el schema de Prisma:

```bash
npx prisma generate
npx prisma db push
```

## 📊 Ver Base de Datos

```bash
npx prisma studio
```

Abre un navegador en `http://localhost:5555` para explorar la base de datos.

## 🚀 Deployment

### Railway

1. Crea una cuenta en [railway.app](https://railway.app)
2. Conecta tu repositorio de GitHub
3. Añade las variables de entorno
4. Railway generará automáticamente una URL pública

### Render

1. Crea una cuenta en [render.com](https://render.com)
2. Crea un nuevo Web Service
3. Conecta tu repositorio
4. Añade las variables de entorno
5. Configura el comando de inicio: `npm start`

### VPS (DigitalOcean, Linode, etc.)

1. Clona el repositorio en tu servidor
2. Instala dependencias
3. Configura un process manager (PM2):

```bash
npm install -g pm2
npm run build
pm2 start dist/bot/index.js --name telegram-bot
pm2 save
pm2 startup
```

4. Configura nginx como reverse proxy

## 📄 Licencia

MIT

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue primero para discutir los cambios propuestos.

## 📞 Soporte

Si tienes problemas, abre un issue en el repositorio.

---

Desarrollado con ❤️ usando TypeScript, Grammy, Mercado Pago y MongoDB

## 📖 Documentación Adicional

- [MONGODB.md](MONGODB.md) - Configuración de MongoDB
- [MONGODB-VS-SQLITE.md](MONGODB-VS-SQLITE.md) - Comparación y migración
- [QUICKSTART.md](QUICKSTART.md) - Inicio rápido
- [FAQ.md](FAQ.md) - Preguntas frecuentes
- [DEPLOYMENT.md](DEPLOYMENT.md) - Guías de deployment
