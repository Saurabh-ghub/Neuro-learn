import React, { createContext, useContext, useState } from 'react';

const LearningContext = createContext();

export const useLearning = () => useContext(LearningContext);

export const LearningProvider = ({ children }) => {
    const [content, setContent] = useState(null); // { chunks: [], total_chunks: 0 }
    const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
    const [mode, setMode] = useState('normal'); // 'normal', 'bionic', 'micro'
    const [fontSize, setFontSize] = useState(16);

    const nextChunk = () => {
        if (content && currentChunkIndex < content.chunks.length - 1) {
            setCurrentChunkIndex(prev => prev + 1);
        }
    };

    const prevChunk = () => {
        if (currentChunkIndex > 0) {
            setCurrentChunkIndex(prev => prev - 1);
        }
    };

    const value = {
        content,
        setContent,
        currentChunkIndex,
        setCurrentChunkIndex,
        mode,
        setMode,
        fontSize,
        setFontSize,
        nextChunk,
        prevChunk,
        currentChunk: content?.chunks[currentChunkIndex] || null
    };

    return (
        <LearningContext.Provider value={value}>
            {children}
        </LearningContext.Provider>
    );
};
