'use client';

import { usePathname } from 'next/navigation';

export default function ResponsiveMainContainer({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdmin = pathname.startsWith('/admin');

    if (isAdmin) {
        return <>{children}</>;
    }

    return <div className="max-w-[1440px] mx-auto w-full px-4">{children}</div>;
}
