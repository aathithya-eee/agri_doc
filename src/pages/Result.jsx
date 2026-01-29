import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Share2, Save, ScanLine, AlertTriangle, CheckCircle, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Avatar from '../components/ui/Avatar';

import { useLanguage } from '../contexts/LanguageContext';

const Result = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { language, t } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [analysis, setAnalysis] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const analyzeParams = async () => {
            if (!state?.image) {
                console.warn("No image in state, using mock for dev if needed or showing error");
                if (process.env.NODE_ENV === 'development') {
                    // Optional: keep mock for dev if no image provided manually
                }
            }

            try {
                const formData = new FormData();
                if (state?.image) formData.append('image', state.image);
                if (state?.cropType) formData.append('cropType', state.cropType);
                if (state?.growthStage) formData.append('growthStage', state.growthStage);
                if (state?.season) formData.append('season', state.season);
                // Pass current language to backend
                formData.append('language', language);


                console.log("Sending Analysis Request...");

                const response = await fetch('/api/analyze', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error(`Server responded with ${response.status}`);
                }

                const data = await response.json();
                console.log("Analysis Result:", data);
                setAnalysis(data);
            } catch (err) {
                console.error("Analysis Error:", err);
                setError("Could not connect to analysis service. Ensure backend is running.");
            } finally {
                setLoading(false);
            }
        };

        analyzeParams();
    }, [state, language]);

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 bg-white/60 text-center">
                <Avatar mood="thinking" size="lg" className="mb-6" />
                <div className="relative w-full max-w-xs bg-gray-200 rounded-full h-2 mb-4 overflow-hidden">
                    <motion.div
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute h-full bg-primary-500 rounded-full"
                    />
                </div>
                <h2 className="text-xl font-display font-bold text-gray-800 mb-2">Analyzing Leaf...</h2>
                <p className="text-gray-500">I'm checking for symptoms using my AI database...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
                <Avatar mood="concerned" size="lg" className="mb-6" />

                <h2 className="text-xl font-display font-bold text-gray-800 mb-2">Analysis Failed</h2>
                <p className="text-gray-600 mb-6 max-w-xs mx-auto">{error}</p>
                <Button variant="primary" onClick={() => navigate('/diagnose')}>
                    Try Again
                </Button>
            </div>
        );
    }

    const diseaseName = analysis?.diseaseName || "Unknown Issue";
    const confidence = analysis?.confidence || 0;
    const isHealthy = diseaseName.toLowerCase() === 'healthy';
    const treatment = analysis?.treatment || { chemical: [], organic: [], prevention: [] };
    const cause = analysis?.cause || "";
    const prevention = analysis?.prevention || [];
    const avatarMood = isHealthy ? 'happy' : 'concerned';
    const statusColor = isHealthy ? 'text-green-600' : 'text-red-500';
    const statusBg = isHealthy ? 'bg-green-100' : 'bg-red-100';

    const chemicalTreatment = Array.isArray(treatment.chemical) && treatment.chemical.length > 0
        ? treatment.chemical[0]
        : "Consult a local expert for chemical options.";

    const organicTreatment = Array.isArray(treatment.organic) && treatment.organic.length > 0
        ? treatment.organic[0]
        : "Neem Oil spray is generally safe.";

    return (
        <div className="h-full flex flex-col overflow-y-auto scrollbar-hide">
            <div className="relative h-72 w-full bg-gray-100 flex-shrink-0">
                {state?.image ? (
                    <img src={URL.createObjectURL(state.image)} className="w-full h-full object-cover" alt="Analyzed Leaf" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                        <ScanLine className="w-12 h-12 text-gray-400" />
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent flex flex-col justify-end p-6">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex items-end justify-between"
                    >
                        <div>
                            <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mb-2 ${isHealthy ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                                {isHealthy ? <CheckCircle size={12} className="mr-1" /> : <AlertTriangle size={12} className="mr-1" />}
                                {isHealthy ? 'HEALTHY CROP' : 'DISEASE DETECTED'}
                            </div>
                            <h1 className="text-3xl font-display font-bold text-white leading-tight">{diseaseName}</h1>
                        </div>
                        {/* Status Avatar Overlay */}
                        <div className="-mb-10 mr-2 drop-shadow-2xl">
                            <Avatar mood={avatarMood} size="md" animate={true} />
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className="px-6 pt-10 pb-6 space-y-6">

                {/* Confidence Meter */}
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span className="font-medium">AI Confidence:</span>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-500 rounded-full" style={{ width: `${confidence}%` }} />
                    </div>
                    <span className="font-bold text-primary-600">{confidence}%</span>
                </div>

                {/* Description */}
                {analysis?.description && (
                    <Card glass={true} className="p-4 bg-white/60">
                        <p className="text-gray-700 leading-relaxed">{analysis.description}</p>
                    </Card>
                )}

                {/* Cause Section */}
                {cause && (
                    <Card className="p-4 bg-orange-50 border-l-4 border-orange-400">
                        <h3 className="font-display font-bold text-orange-800 mb-2">
                            {language === 'ta' ? 'காரணம்' : 'Possible Cause'}
                        </h3>
                        <p className="text-gray-700 leading-relaxed">{cause}</p>
                    </Card>
                )}


                {/* Treatment Section */}
                {!isHealthy && (
                    <div className="space-y-4">
                        <h3 className="font-display font-bold text-gray-900 text-lg flex items-center">
                            <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" />
                            Dr. Plant's Prescription
                        </h3>

                        <Card className="p-5 border-l-4 border-l-amber-500 bg-white">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Recommended Action</span>
                            <p className="font-medium text-gray-800">{organicTreatment}</p>
                            <div className="mt-3 pt-3 border-t border-gray-100">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Alternative (Chemical)</span>
                                <p className="text-sm text-gray-600">{chemicalTreatment}</p>
                            </div>
                        </Card>
                    </div>
                )}

                {/* Prevention Section */}
                {(prevention.length > 0 || analysis?.treatment?.prevention?.length > 0) && (
                    <div className="space-y-4">
                        <h3 className="font-display font-bold text-gray-900 text-lg flex items-center">
                            <Shield className="w-5 h-5 text-blue-500 mr-2" />
                            {language === 'ta' ? 'தடுப்பு முறைகள்' : 'Prevention'}
                        </h3>
                        <Card className="p-5 bg-blue-50 border-blue-100">
                            <ul className="list-disc list-inside space-y-2 text-gray-700">
                                {prevention.length > 0
                                    ? prevention.map((p, i) => <li key={i}>{p}</li>)
                                    : analysis?.treatment?.prevention?.map((p, i) => <li key={i}>{p}</li>)
                                }
                            </ul>
                        </Card>
                    </div>
                )}


                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Button variant="outline" className="flex flex-col h-auto py-3 gap-1">
                        <Save className="w-5 h-5" />
                        <span className="text-xs">Save Report</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-auto py-3 gap-1">
                        <Share2 className="w-5 h-5" />
                        <span className="text-xs">Share Result</span>
                    </Button>
                </div>

                <Button
                    variant="ghost"
                    onClick={() => navigate('/')}
                    className="w-full"
                >
                    <Home className="w-4 h-4 mr-2" />
                    Back to Home
                </Button>

                <div className="h-4" />
            </div>
        </div >
    );
};

export default Result;
