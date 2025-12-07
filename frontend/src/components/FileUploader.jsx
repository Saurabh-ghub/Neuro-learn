import React, { useState } from 'react';
import { Upload, Youtube, FileText, Loader2 } from 'lucide-react';
import { uploadFile, uploadYoutube, uploadText } from '../services/api';
import { useNavigate } from 'react-router-dom';

const FileUploader = () => {
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('pdf'); // pdf, youtube, text
    const navigate = useNavigate();

    const handlePdfUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        try {
            const res = await uploadFile(file);
            navigate(`/learn/${res.job_id}`);
        } catch (err) {
            console.error(err);
            alert('Upload failed');
        } finally {
            setLoading(false);
        }
    };

    const handleYoutubeUpload = async (e) => {
        e.preventDefault();
        const url = e.target.url.value;
        setLoading(true);
        try {
            const res = await uploadYoutube(url);
            navigate(`/learn/${res.job_id}`);
        } catch (err) {
            console.error(err);
            alert('Upload failed');
        } finally {
            setLoading(false);
        }
    };

    const handleTextUpload = async (e) => {
        e.preventDefault();
        const text = e.target.text.value;
        setLoading(true);
        try {
            const res = await uploadText(text);
            navigate(`/learn/${res.job_id}`);
        } catch (err) {
            console.error(err);
            alert('Upload failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Upload Content</h2>

            <div className="flex mb-6 border-b">
                <button
                    className={`flex-1 py-2 flex items-center justify-center gap-2 ${activeTab === 'pdf' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
                    onClick={() => setActiveTab('pdf')}
                >
                    <Upload size={20} /> PDF
                </button>
                <button
                    className={`flex-1 py-2 flex items-center justify-center gap-2 ${activeTab === 'youtube' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
                    onClick={() => setActiveTab('youtube')}
                >
                    <Youtube size={20} /> YouTube
                </button>
                <button
                    className={`flex-1 py-2 flex items-center justify-center gap-2 ${activeTab === 'text' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
                    onClick={() => setActiveTab('text')}
                >
                    <FileText size={20} /> Text
                </button>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="animate-spin text-blue-500 mb-4" size={48} />
                    <p className="text-gray-600">Processing content...</p>
                </div>
            ) : (
                <div className="p-4">
                    {activeTab === 'pdf' && (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors">
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={handlePdfUpload}
                                className="hidden"
                                id="pdf-upload"
                            />
                            <label htmlFor="pdf-upload" className="cursor-pointer flex flex-col items-center">
                                <Upload className="text-gray-400 mb-4" size={48} />
                                <span className="text-gray-600">Click to upload PDF</span>
                            </label>
                        </div>
                    )}

                    {activeTab === 'youtube' && (
                        <form onSubmit={handleYoutubeUpload} className="space-y-4">
                            <input
                                type="url"
                                name="url"
                                placeholder="Paste YouTube URL"
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                            <button type="submit" className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors">
                                Process Video
                            </button>
                        </form>
                    )}

                    {activeTab === 'text' && (
                        <form onSubmit={handleTextUpload} className="space-y-4">
                            <textarea
                                name="text"
                                placeholder="Paste text here..."
                                className="w-full p-3 border rounded-lg h-48 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                required
                            />
                            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors">
                                Process Text
                            </button>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
};

export default FileUploader;
