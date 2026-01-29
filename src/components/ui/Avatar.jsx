import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Map moods to the actual filenames
const AVATAR_IMAGES = {
    greeting: '/assets/characters/greeting.png',
    thinking: '/assets/characters/thinking.png',
    happy: '/assets/characters/happy.png',
    concerned: '/assets/characters/concerned.png'
};

const Avatar = ({
    mood = 'greeting',
    size = 'md',
    className = '',
    animate = true
}) => {
    const sizes = {
        sm: "w-16 h-16",
        md: "w-32 h-32",
        lg: "w-48 h-48",
        xl: "w-64 h-64"
    };

    const imageSrc = AVATAR_IMAGES[mood] || AVATAR_IMAGES.greeting;

    return (
        <div className={`relative ${sizes[size]} ${className}`}>
            <AnimatePresence mode="wait">
                <motion.img
                    key={mood}
                    src={imageSrc}
                    alt={`Agri-Doctor ${mood}`}
                    initial={animate ? { opacity: 0, scale: 0.8, y: 10 } : {}}
                    animate={animate ? { opacity: 1, scale: 1, y: 0 } : {}}
                    exit={animate ? { opacity: 0, scale: 0.8, y: -10 } : {}}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-full h-full object-contain drop-shadow-2xl"
                />
            </AnimatePresence>

            {/* Optional glow effect for 'thinking' or 'happy' */}
            {mood === 'happy' && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5, scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-yellow-400 rounded-full blur-2xl -z-10"
                />
            )}
        </div>
    );
};

export default Avatar;
