import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '',
    database: 'ishine_db'
});

const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('--- BRANDS ---');
    const brands = await prisma.brand.findMany();
    console.log(JSON.stringify(brands, null, 2));

    console.log('\n--- CATEGORIES ---');
    const categories = await prisma.category.findMany();
    console.log(JSON.stringify(categories, null, 2));
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
