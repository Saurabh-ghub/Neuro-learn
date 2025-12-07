import React from 'react';
import FileUploader from '../components/FileUploader';

const UploadPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6 flex flex-col items-center justify-center">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
                    Neuro-learn
                </h1>
                <p className="text-lg text-gray-600 max-w-md mx-auto">
                    Transform educational content into accessible, multimodal learning experiences.
                </p>
            </div>

            <FileUploader />

            <footer className="mt-12 text-gray-400 text-sm">
                &copy; 2024 Neuro-learn. Built for neurodiverse learners.
            </footer>
        </div>
    );
};

export default UploadPage;
