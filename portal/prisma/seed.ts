import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL,
        },
    },
})

async function main() {
    const org = await prisma.organization.create({
        data: {
            name: 'Default Org',
        },
    })

    const hashedPassword = await require('bcryptjs').hash('admin123', 10)
    await prisma.user.upsert({
        where: { email: 'admin@streamad.com' },
        update: {},
        create: {
            email: 'admin@streamad.com',
            password: hashedPassword,
            name: 'Admin User',
            organizationId: org.id,
        },
    })

    console.log('Seed data created.')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
