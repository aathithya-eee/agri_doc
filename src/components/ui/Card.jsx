import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
    children,
    className = '',
    glass = false,
    hover = true,
    delay = 0,
    ...props
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay, ease: "easeOut" }}
            whileHover={hover ? { y: -5, transition: { duration: 0.2 } } : {}}
            className={`
                rounded-2xl 
                ${glass
                    ? 'bg-white/80 backdrop-blur-xl border border-white/50 shadow-glass'
                    : 'bg-white shadow-xl shadow-gray-200/50 border border-gray-100'} 
                ${className}
            `}
            {...props}
        >
            {children}
        </motion.div>
    );
};

export default Card;
