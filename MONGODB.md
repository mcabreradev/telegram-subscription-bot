# 🍃 Configuración de MongoDB

El bot usa MongoDB como base de datos. Puedes usar MongoDB Atlas (gratis) o una instancia local.

## Opción 1: MongoDB Atlas (Recomendado - Gratis)

MongoDB Atlas ofrece un tier gratuito de 512MB, perfecto para empezar.

### Paso 1: Crear cuenta

1. Ve a [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Crea una cuenta gratuita

### Paso 2: Crear un cluster

1. Después de iniciar sesión, haz clic en "Build a Database"
2. Selecciona **Shared** (Free tier)
3. Elige un proveedor cloud (AWS, Google Cloud, o Azure)
4. Selecciona una región cercana a ti
5. Haz clic en "Create Cluster"

### Paso 3: Configurar acceso

1. En "Security Quickstart", crea un usuario:
   - Username: `telegram-bot`
   - Password: Genera una contraseña segura (guárdala)
   
2. Añade tu IP:
   - Opción 1: Haz clic en "Add My Current IP Address"
   - Opción 2: Para permitir desde cualquier IP (desarrollo): `0.0.0.0/0`

### Paso 4: Obtener connection string

1. Haz clic en "Connect" en tu cluster
2. Selecciona "Connect your application"
3. Elige "Node.js" como driver
4. Copia el connection string

Debe verse así:
```
mongodb+srv://telegram-bot:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### Paso 5: Configurar .env

Reemplaza `<password>` con tu contraseña y añade el nombre de la base de datos:

```env
DATABASE_URL="mongodb+srv://telegram-bot:tu_password@cluster0.xxxxx.mongodb.net/telegram-bot?retryWrites=true&w=majority"
```

¡Listo! MongoDB Atlas está configurado.

---

## Opción 2: MongoDB Local

Si prefieres usar MongoDB localmente:

### En Ubuntu/Debian

```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

### En macOS

```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

### En Windows

1. Descarga desde [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Instala siguiendo el wizard
3. Inicia el servicio de MongoDB

### Connection String para local

```env
DATABASE_URL="mongodb://localhost:27017/telegram-bot"
```

---

## Opción 3: MongoDB en Docker

```bash
docker run -d \
  --name telegram-bot-mongo \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  -v mongo-data:/data/db \
  mongo:7.0
```

Connection string:
```env
DATABASE_URL="mongodb://admin:password@localhost:27017/telegram-bot?authSource=admin"
```

---

## Verificar conexión

Después de configurar, verifica la conexión:

```bash
npm run dev
```

Si ves "Bot started successfully!" sin errores de base de datos, ¡está funcionando!

---

## Migrar datos de SQLite a MongoDB

Si ya tenías datos en SQLite, puedes exportarlos:

### 1. Exportar de SQLite

```bash
npx prisma studio
```

Copia los datos manualmente o usa este script:

```javascript
// export-data.js
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function exportData() {
  const users = await prisma.user.findMany({
    include: { subscriptions: true }
  })
  
  console.log(JSON.stringify(users, null, 2))
}

exportData()
```

### 2. Importar a MongoDB

Configura MongoDB y ejecuta:

```bash
npx prisma db push
```

Luego importa los datos manualmente desde Prisma Studio o con un script.

---

## Comandos útiles

```bash
npx prisma generate              # Generar cliente de Prisma
npx prisma db push              # Aplicar schema a MongoDB
npx prisma studio               # Explorar datos en navegador
```

---

## Solución de problemas

### Error: "authentication failed"

- Verifica que el usuario y contraseña sean correctos
- Asegúrate de que la contraseña no tenga caracteres especiales sin escapar

### Error: "IP not whitelisted"

- Ve a MongoDB Atlas → Network Access
- Añade tu IP actual o `0.0.0.0/0` para desarrollo

### Error: "connection refused"

- Verifica que MongoDB esté ejecutándose:
  ```bash
  sudo systemctl status mongod
  ```

### Error: "timeout"

- Verifica tu conexión a internet
- Verifica que el cluster esté activo en Atlas

---

## Ventajas de MongoDB vs SQLite

| Característica | SQLite | MongoDB |
|----------------|--------|---------|
| Escalabilidad | Limitada | Excelente |
| Concurrencia | Limitada | Alta |
| Deployment | Archivo local | Cloud/Local |
| Backup | Manual | Automático (Atlas) |
| Costo | Gratis | Gratis (512MB) |
| Mejor para | Desarrollo | Producción |

---

## Monitoreo (MongoDB Atlas)

1. Ve a tu cluster en Atlas
2. Haz clic en "Metrics"
3. Puedes ver:
   - Conexiones activas
   - Operaciones por segundo
   - Uso de almacenamiento
   - Latencia

---

## Backup automático (MongoDB Atlas)

MongoDB Atlas hace backups automáticos cada 24 horas en el tier gratuito.

Para restaurar:
1. Ve a "Backup" en tu cluster
2. Selecciona un snapshot
3. Haz clic en "Restore"

---

¡Listo! Tu bot ahora usa MongoDB 🚀
