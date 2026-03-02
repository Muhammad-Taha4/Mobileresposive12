import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Start seeding...')

    // 1. Seed Brands
    const brands = [
        { name: 'Apple', slug: 'apple', isActive: true, sortOrder: 1 },
        { name: 'SAMSUNG', slug: 'samsung', isActive: true, sortOrder: 2 },
        { name: 'Google', slug: 'google', isActive: true, sortOrder: 3 },
        { name: 'Motorola', slug: 'motorola', isActive: true, sortOrder: 4 },
        { name: 'OnePlus', slug: 'oneplus', isActive: true, sortOrder: 5 },
        { name: 'Xiaomi', slug: 'xiaomi', isActive: true, sortOrder: 6 },
        { name: 'Huawei', slug: 'huawei', isActive: true, sortOrder: 7 },
        { name: 'Nokia', slug: 'nokia', isActive: true, sortOrder: 8 },
    ]

    for (const b of brands) {
        console.log(`- Upserting brand: ${b.name}`)
        await (prisma.brand as any).upsert({
            where: { name: b.name },
            update: { slug: b.slug, isActive: b.isActive, sortOrder: b.sortOrder },
            create: { name: b.name, slug: b.slug, isActive: b.isActive, sortOrder: b.sortOrder },
        })
    }
    console.log('✅ Brands seeded')

    // 2. Seed Categories
    console.log('🌱 Seeding categories...')
    const categories = [
        { name: 'iPhone Displays', slug: 'iphone-displays', image: '/assets/B1255519-1-400x400.webp', isActive: true, sortOrder: 1 },
        { name: 'Professional Tools', slug: 'tools', image: '/assets/6092C-Professional-Precision-70-in-1-Multifunction-Screwdriver-Set-in-lahore.webp', isActive: true, sortOrder: 2 },
        { name: 'Batteries', slug: 'batteries', image: '/assets/B1083502-1-400x400-1.webp', isActive: true, sortOrder: 3 },
        { name: 'Premium Accessories', slug: 'accessories', image: '/assets/B1288001-1-400x400-1.webp', isActive: true, sortOrder: 4 },
    ]

    for (const c of categories) {
        console.log(`- Upserting category: ${c.name}`)
        await (prisma.category as any).upsert({
            where: { slug: c.slug },
            update: { name: c.name, image: c.image, isActive: c.isActive, sortOrder: c.sortOrder },
            create: { name: c.name, slug: c.slug, image: c.image, isActive: c.isActive, sortOrder: c.sortOrder },
        })
    }
    console.log('✅ Categories seeded')

    // 3. Seed Banners
    console.log('🌱 Seeding banners...')
    const banners = [
        {
            title: 'Next-Gen Mobile Solutions',
            subtitle: 'Quality screens, batteries, and professional tools for repair experts.',
            imageUrl: '/images/banners/banner1.jpeg',
            linkUrl: '/shop',
            buttonText: 'Shop Now',
            position: 1,
            isActive: true,
            sortOrder: 1
        },
        {
            title: 'Wholesale Excellence',
            subtitle: 'Global sourcing for the most reliable inventory in the industry.',
            imageUrl: '/images/banners/banner2.jpeg',
            linkUrl: '/shop',
            buttonText: 'Wholesale Info',
            position: 1,
            isActive: true,
            sortOrder: 2
        },
        {
            title: 'Tools for Pros',
            subtitle: 'Precision engineering for the most delicate mobile repairs.',
            imageUrl: '/images/banners/bannner3.jpeg',
            linkUrl: '/shop?category=tools',
            buttonText: 'View Tools',
            position: 1,
            isActive: true,
            sortOrder: 3
        }
    ]

    for (const b of banners) {
        console.log(`- Creating banner: ${b.title}`)
        const existing = await (prisma.banner as any).findFirst({
            where: { title: b.title, position: 1 }
        })
        if (!existing) {
            await (prisma.banner as any).create({
                data: {
                    title: b.title,
                    subtitle: b.subtitle,
                    imageUrl: b.imageUrl,
                    linkUrl: b.linkUrl,
                    buttonText: b.buttonText,
                    position: b.position,
                    isActive: b.isActive,
                    sortOrder: b.sortOrder
                }
            })
        }
    }
    console.log('✅ Banners seeded')

    console.log('✅ Seeding finished successfully!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
