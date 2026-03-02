import { prisma } from '../src/config/prisma';

async function main() {
    const users = await prisma.user.findMany({
        select: { id: true, email: true, role: true, status: true }
    });
    console.log('USERS IN DB:', users);
}

main().catch(console.error).finally(() => prisma.$disconnect());
