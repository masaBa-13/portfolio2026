'use client';

import { createContext, useContext, ReactNode } from 'react';
import translations, { Translations } from '@/lib/i18n';

// 表示は日本語・昼で固定する
interface AppContextType {
    t: Translations;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
    return (
        <AppContext.Provider value={{ t: translations.ja as Translations }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used within AppProvider');
    return ctx;
}
