import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const product = await prisma.product.findUnique({
        where: { sku: 'vpo' }
    });
    console.log('PRODUCT WITH SKU vpo:', product);
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
