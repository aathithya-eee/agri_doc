import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations } from '../translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('en'); // Default to English
    const [voices, setVoices] = useState([]);
    const [voiceError, setVoiceError] = useState(null);
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Refs for management
    const audioCache = React.useRef({});
    const currentAudioRef = React.useRef(null);
    const abortControllerRef = React.useRef(null);

    // Initialize TTS voices
    useEffect(() => {
        const updateVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            console.log("Loaded voices:", availableVoices.length);
            setVoices(availableVoices);
        };

        // Standard event listener
        window.speechSynthesis.onvoiceschanged = updateVoices;

        // Initial check (Android sometimes doesn't fire event if already loaded)
        updateVoices();

        return () => {
            window.speechSynthesis.onvoiceschanged = null;
        };
    }, []);

    // Verify translation availability
    const t = useCallback((key) => {
        if (!translations[language]) return key;
        return translations[language][key] || key;
    }, [language]);

    // Translate nested objects (like options) safely
    const tOpt = useCallback((category, key) => {
        if (translations[language] &&
            translations[language][category] &&
            translations[language][category][key]) {
            return translations[language][category][key];
        }
        return key;
    }, [language]);

    // Stop all current audio (Server & Browser)
    const stopSpeaking = useCallback(() => {
        // 1. Cancel browser TTS
        window.speechSynthesis.cancel();

        // 2. Stop server audio
        if (currentAudioRef.current) {
            currentAudioRef.current.pause();
            currentAudioRef.current.currentTime = 0;
            currentAudioRef.current = null;
        }

        // 3. Abort any pending fetch
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }

        setIsSpeaking(false);
    }, []);

    // Prefetch audio silently
    const prefetch = useCallback(async (text) => {
        if (!text || language !== 'ta') return;
        if (audioCache.current[text]) return; // Already cached

        try {
            console.log("Prefetching:", text.substring(0, 20) + "...");
            const response = await fetch('/api/speech', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });

            if (response.ok) {
                const blob = await response.blob();
                const audioUrl = URL.createObjectURL(blob);
                audioCache.current[text] = audioUrl;
            }
        } catch (error) {
            console.warn("Prefetch failed:", error);
        }
    }, [language]);

    const speak = useCallback(async (text) => {
        if (!text) return;

        // Stop any previous speech immediately
        stopSpeaking();
        setIsSpeaking(true);
        setVoiceError(null);

        // Server-side TTS for Tamil (using gTTS)
        if (language === 'ta') {
            try {
                let audioUrl = audioCache.current[text];

                // If not in cache, fetch it
                if (!audioUrl) {
                    abortControllerRef.current = new AbortController();
                    const response = await fetch('/api/speech', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ text }),
                        signal: abortControllerRef.current.signal
                    });

                    if (response.ok) {
                        const blob = await response.blob();
                        audioUrl = URL.createObjectURL(blob);
                        audioCache.current[text] = audioUrl; // Cache it
                    } else {
                        throw new Error("Server TTS response not ok");
                    }
                }

                // Play the audio
                if (audioUrl) {
                    const audio = new Audio(audioUrl);
                    currentAudioRef.current = audio;

                    audio.onended = () => setIsSpeaking(false);
                    audio.onerror = () => {
                        console.warn("Audio playback error");
                        setIsSpeaking(false);
                    };

                    await audio.play();
                    return; // Successfully played server audio
                }

            } catch (error) {
                if (error.name === 'AbortError') {
                    console.log("Speech fetch aborted");
                } else {
                    console.error("Error fetching server TTS:", error);
                    // Fallback to browser will happen below
                }
            }
        }

        // Fallback / English Browser TTS
        const utterance = new SpeechSynthesisUtterance(text);

        // CRITICAL: Set absolute default lang first
        const targetLang = language === 'ta' ? 'ta-IN' : 'en-US';
        utterance.lang = targetLang;
        utterance.rate = 0.9;

        // Try to find a specific voice
        const availableVoices = window.speechSynthesis.getVoices();
        let selectedVoice = null;

        if (availableVoices.length > 0) {
            if (language === 'ta') {
                // Try exact match first, then loose match
                selectedVoice = availableVoices.find(v => v.lang === 'ta-IN' || v.lang === 'ta_IN') ||
                    availableVoices.find(v => v.lang.includes('ta'));
            } else {
                selectedVoice = availableVoices.find(v => v.lang.startsWith('en'));
            }
        }

        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }

        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    }, [language, stopSpeaking]);

    // Explicitly set language
    const changeLanguage = (langCode) => {
        if (langCode === 'en' || langCode === 'ta') {
            setLanguage(langCode);
            // Clear cache on language change? Maybe not needed if key is text, 
            // but text differs by language anyway.
        } else {
            setLanguage(prev => prev === 'en' ? 'ta' : 'en');
        }
    };

    return (
        <LanguageContext.Provider value={{
            language,
            setLanguage: changeLanguage,
            t,
            tOpt,
            speak,
            stopSpeaking,
            prefetch,
            isSpeaking,
            voiceError
        }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
