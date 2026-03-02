'use client';

import { Toaster } from 'react-hot-toast';

export default function AppToaster() {
    return (
        <Toaster
            position="top-right"
            toastOptions={{
                duration: 3000,
                style: {
                    border: '1px solid #e2e8f0',
                    color: '#0f172a',
                    fontSize: '13px',
                    fontWeight: 600,
                },
            }}
        />
    );
}
