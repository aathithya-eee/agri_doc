import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check, Volume2 } from 'lucide-react';
import LeafScanner from '../components/LeafScanner';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Card from '../components/ui/Card';
import { useLanguage } from '../contexts/LanguageContext';

const Wizard = () => {
    const navigate = useNavigate();
    const { t, tOpt, speak, prefetch, language, isSpeaking, stopSpeaking } = useLanguage();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
        image: null,
        cropType: '',
        growthStage: '',
        season: '',
    });

    const crops = ["Tomato", "Rice", "Cotton", "Potato", "Chili", "Banana", "Other"];
    const stages = ["Seedling", "Vegetative", "Flowering", "Fruiting"];
    const seasons = ["Summer", "Monsoon", "Winter"];

    const handleNext = () => {
        if (step < 3) setStep(step + 1);
        else {
            navigate('/result', { state: formData });
        }
    };

    const handleBack = () => {
        if (step > 0) setStep(step - 1);
        else navigate('/');
    };

    const updateData = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const SelectionGrid = ({ options, selected, onSelect, category }) => (
        <div className="grid grid-cols-2 gap-3">
            {options.map((opt) => (
                <button
                    key={opt}
                    onClick={() => onSelect(opt)}
                    className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${selected === opt
                        ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-md transform scale-105'
                        : 'border-white/50 bg-white/40 backdrop-blur-sm text-gray-600 hover:border-white hover:bg-white/60'
                        }`}
                >
                    <div className="flex justify-between items-center">
                        <span className="font-display font-medium">{tOpt(category, opt)}</span>
                        {selected === opt && <Check className="w-5 h-5 text-primary-600" />}
                    </div>
                </button>
            ))}
        </div>
    );

    const steps = [
        {
            titleKey: "analysis_needed",
            questionKey: "upload_instruction",
            avatarMood: "greeting",
            component: (
                <div className="bg-white/40 backdrop-blur-sm p-4 rounded-2xl border border-white/50">
                    <LeafScanner onImageSelect={(file) => updateData('image', file)} />
                </div>
            )
        },
        {
            titleKey: "crop_info_title",
            questionKey: "crop_question",
            avatarMood: "thinking",
            component: <SelectionGrid options={crops} selected={formData.cropType} onSelect={(v) => updateData('cropType', v)} category="crops" />
        },
        {
            titleKey: "growth_stage_title",
            questionKey: "growth_question",
            avatarMood: "thinking",
            component: <SelectionGrid options={stages} selected={formData.growthStage} onSelect={(v) => updateData('growthStage', v)} category="stages" />
        },
        {
            titleKey: "season_title",
            questionKey: "season_question",
            avatarMood: "thinking",
            component: <SelectionGrid options={seasons} selected={formData.season} onSelect={(v) => updateData('season', v)} category="seasons" />
        }
    ];

    // Prefetch all audio when language changes or on mount
    useEffect(() => {
        steps.forEach(s => {
            const key = s.questionKey || s.titleKey;
            if (key) {
                prefetch(t(key));
            }
        });
    }, [language, prefetch, t]); // Add 't' as dependency appropriately

    // Play TTS when step changes
    useEffect(() => {
        if (!steps || !steps[step]) return;
        const currentData = steps[step];
        const key = currentData.questionKey || currentData.titleKey;
        if (key) {
            const textToSpeak = t(key);
            // Short delay to allow render, but usage of cache makes it fast
            setTimeout(() => speak(textToSpeak), 100);
        }
    }, [step, language]); // Re-run when step or language changes

    const isNextDisabled = () => {
        if (step === 0 && !formData.image) return true;
        if (step === 1 && !formData.cropType) return true;
        if (step === 2 && !formData.growthStage) return true;
        if (step === 3 && !formData.season) return true;
        return false;
    };

    return (
        <div className="h-full flex flex-col pt-4">
            {/* Navigation Header */}
            <div className="px-6 py-2 flex items-center justify-between">
                <button onClick={handleBack} className="p-2 -ml-2 rounded-full hover:bg-black/5 text-gray-700 transition-colors">
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <div className="flex gap-1.5">
                    {steps.map((_, i) => (
                        <motion.div
                            key={i}
                            initial={false}
                            animate={{
                                width: i === step ? 24 : 8,
                                backgroundColor: i <= step ? '#10b981' : '#e5e7eb'
                            }}
                            className="h-2 rounded-full"
                        />
                    ))}
                </div>
                <div className="w-8" />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto px-6 py-2 scrollbar-hide">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -20, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="space-y-6"
                    >
                        {/* Avatar & Bubble */}
                        <div className="flex flex-col items-center space-y-4">
                            <Avatar mood={steps[step].avatarMood} size="md" />
                            <Card className="w-full bg-white/80 backdrop-blur-md border-none shadow-sm relative group">
                                <div className="p-5 pb-12 text-center">
                                    <p className="text-gray-800 font-medium text-lg leading-relaxed">
                                        {t(steps[step].questionKey)}
                                    </p>
                                </div>

                                {/* Large Speak Button */}
                                <div className="absolute bottom-0 left-0 w-full flex justify-center -mb-5 z-20">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (isSpeaking) {
                                                stopSpeaking();
                                            } else {
                                                const text = t(steps[step].questionKey);
                                                console.log("Speaking:", text);
                                                speak(text);
                                            }
                                        }}
                                        className={`flex items-center space-x-2 px-6 py-2.5 rounded-full shadow-md border-2 border-white transition-all transform active:scale-95 ${isSpeaking
                                                ? 'bg-red-100 hover:bg-red-200 text-red-700 animate-pulse'
                                                : 'bg-primary-100 hover:bg-primary-200 text-primary-700'
                                            }`}
                                    >
                                        {isSpeaking ? (
                                            <Volume2 size={24} className="text-red-600" />
                                        ) : (
                                            <Volume2 size={24} className="text-primary-600" />
                                        )}
                                        <span className="font-bold text-sm">
                                            {isSpeaking
                                                ? (language === 'ta' ? 'நிறுத்து' : 'Stop')
                                                : (language === 'ta' ? 'கேள்' : 'Listen')
                                            }
                                        </span>
                                    </button>
                                </div>
                            </Card>
                        </div>

                        {/* Interactive Component */}
                        <div className="pt-2 pb-20">
                            {steps[step].component}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Fixed Bottom Action Bar */}
            <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-white via-white/80 to-transparent z-10">
                <Button
                    variant="primary"
                    size="lg"
                    className="w-full shadow-lg shadow-primary-500/20"
                    onClick={handleNext}
                    disabled={isNextDisabled()}
                >
                    {step === steps.length - 1 ? t('analyze') : t('continue')}
                    {step < steps.length - 1 && <ChevronRight className="ml-2 w-5 h-5" />}
                </Button>
            </div>
        </div>
    );
};

export default Wizard;
