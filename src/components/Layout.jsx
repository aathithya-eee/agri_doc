import React from 'react';
import { Sprout } from 'lucide-react';
import { motion } from 'framer-motion';
import { LanguageProvider, useLanguage } from '../contexts/LanguageContext';
import LanguageToggle from './ui/LanguageToggle';

// Internal Header component to access context
const Header = () => {
    const { t, voiceError } = useLanguage();
    return (
        <>
            <header className="px-6 py-5 flex items-center justify-between z-10 bg-white/50 backdrop-blur-md border-b border-white/30 sticky top-0">
                <div className="flex items-center space-x-2">
                    <div className="bg-primary-500 p-2 rounded-xl text-white shadow-lg shadow-primary-500/30">
                        <Sprout size={20} strokeWidth={2.5} />
                    </div>
                    <span className="font-display font-bold text-xl text-primary-900 tracking-tight">
                        Agri-Doctor
                    </span>
                </div>
                <LanguageToggle />
            </header>
            {/* Error Banner for Missing Voice */}
            {voiceError && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-red-50 border-b border-red-200 px-6 py-2 text-xs text-red-600 font-medium text-center"
                >
                    {voiceError}
                </motion.div>
            )}
        </>
    );
};

const Layout = ({ children }) => {
    return (
        <LanguageProvider>
            <div className="min-h-screen w-full flex justify-center py-4 sm:py-8 px-2 sm:px-4">
                <div className="w-full max-w-md h-[850px] bg-white/60 backdrop-blur-xl rounded-[40px] shadow-2xl border border-white/50 relative overflow-hidden flex flex-col">

                    {/* Decorative Elements */}
                    <div className="absolute top-0 left-0 w-64 h-64 bg-primary-300/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-secondary-300/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

                    <Header />

                    {/* Main Content */}
                    <main className="flex-1 overflow-y-auto overflow-x-hidden relative scrollbar-hide">
                        {children}
                    </main>

                    {/* Footer */}
                    <footer className="px-6 py-3 text-center text-xs text-gray-500 bg-white/30 backdrop-blur-md border-t border-white/30">
                        <p>AI-Powered Crop Assistant © 2024</p>
                    </footer>
                </div>
            </div>
        </LanguageProvider>
    );
};

export default Layout;
