import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { motion } from 'framer-motion';

const LanguageToggle = ({ className = '' }) => {
    const { language, setLanguage } = useLanguage();

    return (
        <div className={`relative flex bg-white/40 backdrop-blur-md border border-white/50 rounded-full p-1 shadow-inner ${className}`}>
            {/* Sliding Background */}
            <motion.div
                layout
                className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full shadow-sm z-0 ${language === 'en' ? 'bg-white left-1' : 'bg-orange-500 right-1'
                    }`}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />

            <button
                onClick={() => language !== 'en' && setLanguage('en')}
                className={`relative z-10 flex items-center justify-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 w-24 ${language === 'en' ? 'text-primary-800' : 'text-gray-600 hover:text-primary-700'
                    }`}
            >
                <span className="text-lg mr-1">🇺🇸</span>
                English
            </button>

            <button
                onClick={() => language !== 'ta' && setLanguage('ta')}
                className={`relative z-10 flex items-center justify-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 w-24 ${language === 'ta' ? 'text-white' : 'text-gray-600 hover:text-primary-700'
                    }`}
            >
                <span className="text-lg mr-1">🇮🇳</span>
                தமிழ்
            </button>
        </div>
    );
};

export default LanguageToggle;
