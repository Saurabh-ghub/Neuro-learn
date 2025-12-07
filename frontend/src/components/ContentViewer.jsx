import React, { useState, useEffect } from 'react';
import { useLearning } from '../contexts/LearningContext';
import { microChunkText } from '../services/api';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

const BionicText = ({ text }) => {
    if (!text) return null;

    const words = text.split(' ');
    return (
        <p className="leading-relaxed break-words">
            {words.map((word, i) => {
                const mid = Math.ceil(word.length / 2);
                const boldPart = word.slice(0, mid);
                const normalPart = word.slice(mid);
                return (
                    <span key={i} className="mr-1">
                        <b className="font-bold text-gray-900">{boldPart}</b>
                        <span className="text-gray-700">{normalPart}</span>
                    </span>
                );
            })}
        </p>
    );
};

const MicroChunkView = ({ text }) => {
    const [chunks, setChunks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchChunks = async () => {
            setLoading(true);
            try {
                const res = await microChunkText(text);
                setChunks(res.chunks);
            } catch (err) {
                console.error(err);
                setError('Failed to generate micro-chunks');
            } finally {
                setLoading(false);
            }
        };

        if (text) fetchChunks();
    }, [text]);

    if (loading) return <div className="flex justify-center p-4"><Loader2 className="animate-spin text-purple-500" /></div>;
    if (error) return <div className="text-red-500">{error}</div>;

    return (
        <ul className="space-y-4">
            {chunks.map((chunk, i) => (
                <li key={i} className="flex gap-3 p-3 bg-purple-50 rounded-lg border border-purple-100">
                    <div className="min-w-[24px] h-6 flex items-center justify-center bg-purple-200 text-purple-700 rounded-full text-xs font-bold mt-0.5">
                        {i + 1}
                    </div>
                    <span className="text-gray-800 font-medium leading-relaxed">{chunk}</span>
                </li>
            ))}
        </ul>
    );
};

const ContentViewer = () => {
    const { currentChunk, mode, fontSize } = useLearning();

    if (!currentChunk) return <div className="text-gray-500 text-center mt-10">No content loaded</div>;

    return (
        <div
            className={clsx(
                "bg-white rounded-xl shadow-sm p-8 transition-all duration-300",
                mode === 'focus' && "max-w-2xl mx-auto"
            )}
            style={{ fontSize: `${fontSize}px` }}
        >
            <div className="prose max-w-none">
                {mode === 'bionic' ? (
                    <BionicText text={currentChunk.text} />
                ) : mode === 'micro' ? (
                    <MicroChunkView text={currentChunk.text} />
                ) : (
                    <p className="leading-relaxed text-gray-800">{currentChunk.text}</p>
                )}
            </div>
        </div>
    );
};

export default ContentViewer;
