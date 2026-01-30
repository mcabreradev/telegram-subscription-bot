import { PrismaClient as SQLiteClient } from '@prisma/client'
import { PrismaClient as MongoClient } from '@prisma/client'
import fs from 'fs'

const sqliteUrl = process.env.SQLITE_URL || 'file:./dev.db'
const mongoUrl = process.env.DATABASE_URL

if (!mongoUrl) {
  console.error('Error: DATABASE_URL no configurado para MongoDB')
  process.exit(1)
}

console.log('🔄 Iniciando migración de SQLite a MongoDB...')
console.log(`📂 SQLite: ${sqliteUrl}`)
console.log(`🍃 MongoDB: ${mongoUrl}`)

async function migrate() {
  console.log('\n1️⃣ Conectando a SQLite...')
  const sqlite = new SQLiteClient({
    datasources: {
      db: { url: sqliteUrl }
    }
  })

  console.log('2️⃣ Conectando a MongoDB...')
  const mongo = new MongoClient({
    datasources: {
      db: { url: mongoUrl }
    }
  })

  try {
    console.log('\n3️⃣ Exportando datos de SQLite...')
    const users = await sqlite.user.findMany({
      include: {
        subscriptions: true
      }
    })

    console.log(`   ✅ ${users.length} usuarios encontrados`)

    fs.writeFileSync('migration-backup.json', JSON.stringify(users, null, 2))
    console.log('   ✅ Backup guardado en migration-backup.json')

    console.log('\n4️⃣ Importando datos a MongoDB...')
    
    let userCount = 0
    let subCount = 0

    for (const user of users) {
      const { id, subscriptions, ...userData } = user

      console.log(`   📤 Migrando usuario: ${userData.telegramId}`)

      const existingUser = await mongo.user.findUnique({
        where: { telegramId: userData.telegramId }
      })

      let createdUser

      if (existingUser) {
        console.log(`      ⚠️  Usuario ya existe, actualizando...`)
        createdUser = await mongo.user.update({
          where: { telegramId: userData.telegramId },
          data: userData
        })
      } else {
        createdUser = await mongo.user.create({
          data: userData
        })
        userCount++
      }

      for (const sub of subscriptions) {
        const { id, userId, ...subData } = sub

        const existingSub = await mongo.subscription.findFirst({
          where: {
            preferenceId: subData.preferenceId
          }
        })

        if (existingSub) {
          console.log(`      ⚠️  Suscripción ${subData.preferenceId} ya existe, saltando...`)
          continue
        }

        await mongo.subscription.create({
          data: {
            ...subData,
            userId: createdUser.id,
            expiresAt: subData.expiresAt ? new Date(subData.expiresAt) : null,
            createdAt: new Date(subData.createdAt),
            updatedAt: new Date(subData.updatedAt)
          }
        })
        subCount++
      }
    }

    console.log('\n✅ Migración completada exitosamente!')
    console.log(`   👥 ${userCount} usuarios migrados`)
    console.log(`   📦 ${subCount} suscripciones migradas`)
    console.log('\n💡 Tip: Actualiza DATABASE_URL en .env para usar MongoDB')

  } catch (error) {
    console.error('\n❌ Error durante la migración:')
    console.error(error)
    console.log('\n💾 Backup guardado en migration-backup.json')
    process.exit(1)
  } finally {
    await sqlite.$disconnect()
    await mongo.$disconnect()
  }
}

migrate()
