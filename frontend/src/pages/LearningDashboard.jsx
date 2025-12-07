import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getJobStatus } from '../services/api';
import { useLearning } from '../contexts/LearningContext';
import ContentViewer from '../components/ContentViewer';
import VisualizerPanel from '../components/VisualizerPanel';
import QuizInterface from '../components/QuizInterface';
import { ArrowLeft, ChevronLeft, ChevronRight, Settings, BookOpen, Eye, Zap } from 'lucide-react';

const LearningDashboard = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const {
        setContent,
        content,
        currentChunkIndex,
        nextChunk,
        prevChunk,
        mode,
        setMode,
        fontSize,
        setFontSize
    } = useLearning();

    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState(null);

    // Resizable sidebar state
    const [sidebarWidth, setSidebarWidth] = useState(384); // Default 384px (w-96)
    const [isResizing, setIsResizing] = useState(false);

    const startResizing = React.useCallback((mouseDownEvent) => {
        setIsResizing(true);
    }, []);

    const stopResizing = React.useCallback(() => {
        setIsResizing(false);
    }, []);

    const resize = React.useCallback(
        (mouseMoveEvent) => {
            if (isResizing) {
                const newWidth = window.innerWidth - mouseMoveEvent.clientX;
                if (newWidth > 200 && newWidth < 800) { // Min 200px, Max 800px
                    setSidebarWidth(newWidth);
                }
            }
        },
        [isResizing]
    );

    useEffect(() => {
        window.addEventListener("mousemove", resize);
        window.addEventListener("mouseup", stopResizing);
        return () => {
            window.removeEventListener("mousemove", resize);
            window.removeEventListener("mouseup", stopResizing);
        };
    }, [resize, stopResizing]);

    useEffect(() => {
        let interval;

        const checkStatus = async () => {
            try {
                const status = await getJobStatus(jobId);
                setProgress(status.progress);

                if (status.status === 'completed') {
                    setContent(status.result);
                    setLoading(false);
                    clearInterval(interval);
                } else if (status.status === 'failed') {
                    setError(status.error || 'Processing failed');
                    setLoading(false);
                    clearInterval(interval);
                }
            } catch (err) {
                console.error(err);
                setError('Failed to fetch status');
                setLoading(false);
                clearInterval(interval);
            }
        };

        checkStatus();
        interval = setInterval(checkStatus, 2000);

        return () => clearInterval(interval);
    }, [jobId, setContent]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <div className="w-64 bg-gray-200 rounded-full h-4 mb-4 overflow-hidden">
                    <div
                        className="bg-blue-600 h-4 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <p className="text-gray-600 font-medium">Processing content... {progress}%</p>
                <p className="text-sm text-gray-400 mt-2">Generating multimodal assets</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 text-red-600">
                <h2 className="text-2xl font-bold mb-2">Error</h2>
                <p>{error}</p>
                <button
                    onClick={() => navigate('/')}
                    className="mt-4 px-4 py-2 bg-white border border-red-200 rounded-lg hover:bg-red-50"
                >
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col" style={{ cursor: isResizing ? 'col-resize' : 'auto' }}>
            {/* Header */}
            <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-800">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="font-bold text-xl text-gray-800">Learning Dashboard</h1>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex bg-gray-100 rounded-lg p-1">
                        <button
                            onClick={() => setMode('normal')}
                            className={`p-2 rounded-md transition-all ${mode === 'normal' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                            title="Normal View"
                        >
                            <BookOpen size={18} />
                        </button>
                        <button
                            onClick={() => setMode('bionic')}
                            className={`p-2 rounded-md transition-all ${mode === 'bionic' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                            title="Bionic Reading"
                        >
                            <Eye size={18} />
                        </button>
                        <button
                            onClick={() => setMode('focus')}
                            className={`p-2 rounded-md transition-all ${mode === 'focus' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                            title="Focus Mode"
                        >
                            <Zap size={18} />
                        </button>
                        <button
                            onClick={() => setMode('micro')}
                            className={`p-2 rounded-md transition-all ${mode === 'micro' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                            title="Micro-Chunking"
                        >
                            <span className="font-bold text-xs">Micro</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-2 border-l pl-4">
                        <span className="text-sm text-gray-500">A</span>
                        <input
                            type="range"
                            min="14"
                            max="24"
                            value={fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                            className="w-24 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-lg text-gray-500">A</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-hidden flex">
                {/* Left Sidebar (Navigation) - Hidden on mobile, could be collapsible */}
                <div className="w-64 bg-white border-r overflow-y-auto hidden lg:block p-4">
                    <h3 className="font-bold text-gray-500 text-xs uppercase tracking-wider mb-4">Content Segments</h3>
                    <div className="space-y-2">
                        {content?.chunks.map((chunk, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    // Use context to set index? We need to expose setIndex if we want direct nav
                                    // For now, we rely on prev/next, but let's assume we can jump
                                    // We need to expose setCurrentChunkIndex in context properly
                                    // The context has setCurrentChunkIndex
                                }}
                                className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${idx === currentChunkIndex ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-gray-50 text-gray-600'}`}
                            >
                                Segment {idx + 1}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Center Panel (Content) */}
                <div className="flex-1 overflow-y-auto p-6 relative">
                    <div className="max-w-4xl mx-auto pb-24">
                        <ContentViewer />
                        <QuizInterface />
                    </div>

                    {/* Navigation Controls */}
                    <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-center items-center gap-8 lg:pl-64" style={{ paddingRight: sidebarWidth }}>
                        <button
                            onClick={prevChunk}
                            disabled={currentChunkIndex === 0}
                            className="flex items-center gap-2 px-6 py-2 rounded-full border hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft size={20} /> Previous
                        </button>
                        <span className="text-sm text-gray-500 font-medium">
                            {currentChunkIndex + 1} / {content?.chunks.length || 0}
                        </span>
                        <button
                            onClick={nextChunk}
                            disabled={!content || currentChunkIndex === content.chunks.length - 1}
                            className="flex items-center gap-2 px-6 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                        >
                            Next <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Resizer Handle */}
                <div
                    className="w-1 bg-gray-200 hover:bg-blue-400 cursor-col-resize transition-colors hidden xl:block"
                    onMouseDown={startResizing}
                />

                {/* Right Sidebar (Visualizer) */}
                <div
                    className="bg-gray-50 border-l p-4 hidden xl:block overflow-y-auto"
                    style={{ width: sidebarWidth }}
                >
                    <VisualizerPanel />
                </div>
            </main>
        </div>
    );
};

export default LearningDashboard;
