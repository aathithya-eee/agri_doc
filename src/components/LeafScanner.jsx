import React, { useState, useRef } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const LeafScanner = ({ onImageSelect }) => {
    const { t } = useLanguage();
    const [preview, setPreview] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setPreview(url);
            onImageSelect(file);
        }
    };

    const clearImage = () => {
        setPreview(null);
        onImageSelect(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="w-full space-y-4">
            <div className="text-center space-y-2 mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{t('step_1_title')}</h2>
                <p className="text-gray-500">{t('step_1_desc')}</p>
            </div>

            {preview ? (
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg border-2 border-green-500">
                    <img src={preview} alt="Leaf Preview" className="w-full h-full object-cover" />
                    <button
                        onClick={clearImage}
                        className="absolute top-4 right-4 bg-white/90 p-2 rounded-full text-red-500 hover:bg-white transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="h-48 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center bg-gray-50 hover:bg-green-50 hover:border-green-300 transition-colors group"
                    >
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <Upload className="w-8 h-8 text-green-600" />
                        </div>
                        <span className="font-medium text-gray-600">{t('upload_gallery')}</span>
                    </button>

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />

                    {/* Note: Actual camera access in PWA often uses the standard file input with capture attribute */}
                    <div className="relative">
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer"
                        />
                        <button className="w-full py-4 bg-primary-600 text-white rounded-xl font-semibold flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                            <Camera className="w-5 h-5 mr-2" />
                            {t('open_camera')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeafScanner;
