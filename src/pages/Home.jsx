import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Camera, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Avatar from '../components/ui/Avatar';
import { useLanguage } from '../contexts/LanguageContext';

const Home = () => {
    const navigate = useNavigate();
    const { t, language } = useLanguage();

    const isTamil = language === 'ta';

    return (
        <div className="min-h-full flex flex-col p-6 pb-10">
            {/* Hero Section */}
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 mt-4">

                <Avatar mood="greeting" size="xl" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-3 max-w-[280px]"
                >
                    <h1 className={`${isTamil ? 'text-3xl leading-snug' : 'text-4xl leading-tight'} font-extrabold text-gray-900`}>
                        {t('welcome_title')} <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-400">
                            {t('welcome_subtitle')}
                        </span>
                    </h1>
                    <p className={`text-gray-600 ${isTamil ? 'text-base' : 'text-lg'} leading-relaxed`}>
                        {t('welcome_desc')}
                    </p>
                </motion.div>

            </div>

            {/* Feature Cards - now more compact/integrated */}
            <div className="space-y-4 mb-8">
                <Card
                    className="p-5 flex items-center space-x-4 border-l-4 border-l-primary-500 bg-white/40"
                    glass={true}
                    hover={false}
                    delay={0.4}
                >
                    <div className="bg-primary-100/80 p-3 rounded-full text-primary-600">
                        <Camera size={24} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-gray-900">{t('snap_photo_title')}</h3>
                        <p className="text-sm text-gray-600">{t('snap_photo_desc')}</p>
                    </div>
                </Card>

                <Card
                    className="p-5 flex items-center space-x-4 border-l-4 border-l-secondary-500 bg-white/40"
                    glass={true}
                    hover={false}
                    delay={0.5}
                >
                    <div className="bg-secondary-100/80 p-3 rounded-full text-secondary-600">
                        <Sparkles size={24} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-gray-900">{t('instant_cure_title')}</h3>
                        <p className="text-sm text-gray-600">{t('instant_cure_desc')}</p>
                    </div>
                </Card>
            </div>

            {/* Action Buttons */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="w-full space-y-4"
            >
                <Button
                    variant="primary"
                    size="lg"
                    className="w-full justify-between group"
                    onClick={() => navigate('/diagnose')}
                >
                    <span className="flex items-center">
                        <Camera className="mr-2" size={20} />
                        {t('start_diagnosis')}
                    </span>
                    <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </Button>

                <Button
                    variant="ghost"
                    className="w-full"
                >
                    {t('view_history')}
                </Button>
            </motion.div>
        </div>
    );
};

export default Home;
