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
    console.log('🚀 Updating Taxonomy Assets (Logos & Icons)...');

    // 1. Update Brands
    const brandUpdates = [
        { slug: 'apple', logo: '/images/brands/apple.svg' },
        { slug: 'samsung', logo: '/images/brands/samsung.svg' },
        { slug: 'motorola', logo: '/images/brands/motorola.svg' },
        { slug: 'google', logo: '/images/brands/google.svg' },
        { slug: 'oneplus', logo: '/images/brands/oneplus.svg' },
        { slug: 'nokia', logo: '/images/brands/nokia.svg' },
        { slug: 'ishine-tools', logo: '/images/brands/ishine.svg' },
    ];

    for (const update of brandUpdates) {
        await prisma.brand.updateMany({
            where: { slug: update.slug },
            data: { logo: update.logo }
        });
    }
    console.log('✅ Updated brand logos.');

    // 2. Update Categories
    const categoryUpdates = [
        { slug: 'screens', image: '/assets/B1255519-1-400x400.webp', icon: 'display_settings' },
        { slug: 'batteries', image: '/assets/B1083502-1-400x400-1.webp', icon: 'battery_full' },
        { slug: 'tools-supplies', image: '/assets/6092C-Professional-Precision-70-in-1-Multifunction-Screwdriver-Set-in-lahore.webp', icon: 'build' },
        { slug: 'charging-ports', image: '/assets/C2.webp', icon: 'usb' },
        { slug: 'accessories', image: '/assets/B1288001-1-400x400-1.webp', icon: 'headset' },
        { slug: 'board-components', image: '/assets/B1255519-2-400x400.webp', icon: 'memory' },
    ];

    for (const update of categoryUpdates) {
        await prisma.category.updateMany({
            where: { slug: update.slug },
            data: {
                image: update.image,
                icon: update.icon
            }
        });
    }
    console.log('✅ Updated category icons/images.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
