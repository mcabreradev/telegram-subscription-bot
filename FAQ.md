# ❓ Preguntas Frecuentes (FAQ)

## 🚀 Configuración Inicial

### ¿Cómo obtengo el token del bot de Telegram?

1. Abre Telegram y busca [@BotFather](https://t.me/botfather)
2. Envía `/newbot`
3. Sigue las instrucciones (nombre del bot, username)
4. BotFather te dará un token como: `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`
5. Copia ese token en tu `.env`

### ¿Cómo obtengo el ID de mi grupo de Telegram?

1. Añade [@userinfobot](https://t.me/userinfobot) a tu grupo
2. El bot te enviará información del grupo
3. Copia el **Chat ID** (debe empezar con `-100`)
4. Remueve el bot del grupo
5. Pega el ID en tu `.env`

### ¿Cómo obtengo el Access Token de Mercado Pago?

1. Ve a [developers.mercadopago.com](https://www.mercadopago.com.ar/developers/panel)
2. Inicia sesión con tu cuenta de Mercado Pago
3. Crea una nueva aplicación
4. En la sección "Credenciales", copia el **Access Token**
5. Para pruebas, usa el token de **Test**
6. Para producción, usa el token de **Producción**

---

## 🔧 Problemas Comunes

### El bot no responde a `/start`

**Causas posibles:**
- Token del bot incorrecto
- Bot no está ejecutándose
- Bot no tiene permisos

**Soluciones:**
1. Verifica el token en `.env`
2. Ejecuta `npm run dev` y busca errores
3. Asegúrate de haber iniciado una conversación con el bot

### Los pagos no se confirman automáticamente

**Causas posibles:**
- Webhook no configurado correctamente
- URL del webhook no es accesible públicamente
- Access Token de Mercado Pago inválido

**Soluciones:**
1. Verifica que `WEBHOOK_URL` en `.env` sea accesible públicamente (HTTPS)
2. Usa ngrok para desarrollo: `ngrok http 3000`
3. Verifica los logs del servidor: `npm run dev`
4. Prueba el webhook manualmente:
```bash
curl -X POST https://tu-dominio.com/mercadopago \
  -H 'Content-Type: application/json' \
  -d '{"type":"payment","data":{"id":"123"}}'
```

### Los usuarios no pueden entrar al grupo

**Causas posibles:**
- Bot no es administrador del grupo
- ID del grupo incorrecto
- Link de invitación expirado

**Soluciones:**
1. Ve a la configuración del grupo → Administradores
2. Añade el bot como administrador con permisos para:
   - Añadir miembros
   - Banear usuarios
   - Crear links de invitación
3. Verifica que el ID del grupo en `.env` sea correcto
4. El bot genera links de un solo uso que expiran en 1 hora

### Error: "Cannot find module"

**Causa:** Dependencias no instaladas o mal compiladas

**Solución:**
```bash
rm -rf node_modules
npm install
npx prisma generate
npm run build
```

### Error de base de datos

**Causa:** Schema de Prisma no sincronizado o MongoDB no conectado

**Solución:**
```bash
npx prisma generate
npx prisma db push
```

Si usas MongoDB Atlas, verifica:
- Que el connection string sea correcto
- Que tu IP esté en la whitelist
- Que el usuario y contraseña sean correctos

---

## 💳 Mercado Pago

### ¿Puedo usar el modo test?

Sí, Mercado Pago tiene un modo test:
1. Usa el Access Token de **Test**
2. Usa tarjetas de prueba: [Tarjetas de prueba](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/additional-content/test-cards)
3. Los pagos no serán reales

### ¿Cómo cambio de test a producción?

1. Cambia el Access Token en `.env` al de **Producción**
2. Reinicia el bot
3. Los pagos ahora serán reales

### ¿Qué monedas soporta?

El bot está configurado para ARS (pesos argentinos), pero puedes cambiarlo:

En `src/config/index.ts`:
```typescript
plans: {
  weekly: {
    name: 'VIP Semanal',
    price: 2970,  // Centavos (29.70 ARS)
    duration: 7,
  }
}
```

En `src/services/mercadopago.ts`:
```typescript
currency_id: 'ARS',  // Cambia a 'USD', 'BRL', etc.
```

### ¿Mercado Pago cobra comisiones?

Sí, Mercado Pago cobra:
- Comisión por transacción (varía según país)
- Impuestos según tu país

Consulta las tarifas en [mercadopago.com/costs](https://www.mercadopago.com.ar/costs)

---

## 🎨 Personalización

### ¿Cómo cambio los precios?

Edita `src/config/index.ts`:
```typescript
plans: {
  weekly: {
    name: 'VIP Semanal',
    price: 2970,  // Precio en centavos
    duration: 7,
  }
}
```

### ¿Cómo añado más planes?

En `src/config/index.ts`:
```typescript
plans: {
  weekly: { /* ... */ },
  monthly: { /* ... */ },
  yearly: { /* ... */ },
  lifetime: {  // Nuevo plan
    name: 'VIP De por vida',
    price: 99900,
    duration: 36500,  // 100 años
    description: 'Acceso permanente'
  }
}
```

En `src/bot/keyboards/plans.ts`, añade el botón:
```typescript
keyboard
  .text(`💎 ${CONFIG.plans.lifetime.name}`, 'plan:lifetime')
```

### ¿Cómo cambio los mensajes del bot?

Edita los archivos en `src/bot/handlers/`:
- `start.ts` - Mensaje de bienvenida
- `payment.ts` - Mensajes de pago y verificación

---

## 📊 Gestión

### ¿Cómo veo las suscripciones activas?

```bash
npx prisma studio
```

Abre http://localhost:5555 y explora la tabla `Subscription`.

### ¿Cómo cancelo una suscripción manualmente?

En Prisma Studio:
1. Busca la suscripción en la tabla `Subscription`
2. Cambia `status` a `cancelled`
3. Guarda los cambios

### ¿Cómo extiendo una suscripción?

En Prisma Studio:
1. Busca la suscripción
2. Cambia `expiresAt` a la nueva fecha
3. Guarda los cambios

### ¿Puedo tener múltiples grupos VIP?

Sí, pero necesitarías modificar el código para soportar múltiples grupos. Por ahora, el bot solo soporta un grupo.

---

## 🔐 Seguridad

### ¿Es seguro el bot?

Sí, el bot implementa:
- Validación de pagos mediante webhooks oficiales de Mercado Pago
- Links de invitación de un solo uso con expiración
- Verificación de estado de suscripción antes de dar acceso

### ¿Dónde se almacenan los datos?

Los datos se almacenan en MongoDB. Puedes usar:
- **MongoDB Atlas** (recomendado): Base de datos en la nube con 512MB gratis
- **MongoDB local**: Instalación en tu servidor
- **MongoDB en Docker**: Contenedor de Docker

No hay información sensible de pagos, solo referencias de Mercado Pago.

### ¿Qué datos se guardan?

- ID de Telegram del usuario
- Username, nombre y apellido (públicos de Telegram)
- Información de suscripción (plan, fecha, estado)
- IDs de referencia de Mercado Pago (no datos de tarjetas)

---

## 🚀 Deployment

### ¿Qué servicios recomiendan para hosting?

**Para empezar:**
- Railway (gratis, fácil de usar)
- Render (gratis con limitaciones)

**Para producción:**
- DigitalOcean ($5/mes)
- Linode ($5/mes)
- AWS / GCP (más complejo, escalable)

### ¿Necesito un dominio?

Sí, necesitas un dominio con HTTPS para:
- Recibir webhooks de Mercado Pago
- URLs de retorno después del pago

Opciones:
- Comprar un dominio (.com, .ar, etc.)
- Usar subdominios gratuitos de Railway/Render
- Usar ngrok para desarrollo (no recomendado para producción)

### ¿Cómo configuro HTTPS?

**Con nginx:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com
```

**Con Railway/Render:**
HTTPS viene configurado automáticamente.

---

## 📱 Telegram

### ¿Puedo usar el bot en canales en vez de grupos?

No directamente. El bot está diseñado para grupos privados. Para canales, necesitarías modificar la lógica de acceso.

### ¿El bot puede gestionar múltiples grupos?

El código actual solo soporta un grupo, pero podrías extenderlo para soportar múltiples grupos por plan.

### ¿Puedo personalizar los permisos de los usuarios?

Sí, modifica `src/services/telegram.ts` para ajustar los permisos al crear los links de invitación.

---

## 🐛 Debugging

### ¿Cómo veo los logs?

**Desarrollo:**
```bash
npm run dev
```

**Producción (PM2):**
```bash
pm2 logs telegram-bot
```

### ¿Cómo pruebo el webhook localmente?

```bash
curl -X POST http://localhost:3000/mercadopago \
  -H 'Content-Type: application/json' \
  -d '{"type":"payment","data":{"id":"test123"}}'
```

### ¿Cómo reseteo la base de datos?

**Para MongoDB Atlas:**
1. Ve a tu cluster en MongoDB Atlas
2. Collections → Elimina las collections manualmente
3. O ejecuta:
```bash
npx prisma db push --force-reset
```

**Para MongoDB local:**
```bash
npx prisma db push --force-reset
```

⚠️ **Advertencia:** Esto eliminará todos los datos.

---

## 📞 Soporte

### ¿Dónde reporto bugs?

Abre un issue en el repositorio de GitHub con:
- Descripción del problema
- Pasos para reproducirlo
- Logs de error
- Versión de Node.js

### ¿Dónde puedo pedir ayuda?

- Issues de GitHub
- Grupo de Telegram (si existe)
- Documentación oficial de Grammy y Mercado Pago
