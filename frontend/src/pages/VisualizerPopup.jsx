import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { Loader2 } from 'lucide-react';

mermaid.initialize({
    startOnLoad: true,
    theme: 'default',
    securityLevel: 'loose',
});

const VisualizerPopup = () => {
    const [diagramCode, setDiagramCode] = useState('');
    const [svgContent, setSvgContent] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        // Load diagram from local storage
        const code = localStorage.getItem('popup_mermaid_code');
        if (code) {
            setDiagramCode(code);
        }

        // Listen for updates from the main window
        const handleStorageChange = (e) => {
            if (e.key === 'popup_mermaid_code') {
                setDiagramCode(e.newValue);
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    useEffect(() => {
        const renderDiagram = async () => {
            if (diagramCode) {
                try {
                    setError(null);
                    const id = `mermaid-popup-${Date.now()}`;
                    const { svg } = await mermaid.render(id, diagramCode);
                    setSvgContent(svg);
                } catch (err) {
                    console.error("Mermaid Render Error:", err);
                    setError("Failed to render diagram. Syntax error likely.");
                }
            }
        };

        renderDiagram();
    }, [diagramCode]);

    return (
        <div className="min-h-screen bg-white p-4 flex flex-col">
            <header className="mb-4 pb-2 border-b flex justify-between items-center">
                <h1 className="font-bold text-gray-800 text-lg">Visualizer Popup</h1>
                <span className="text-xs text-gray-500">Updates automatically</span>
            </header>

            <div className="flex-1 overflow-auto flex items-center justify-center bg-gray-50 rounded-lg border p-4">
                {error ? (
                    <div className="text-red-500 text-center">
                        <p>{error}</p>
                        <pre className="text-xs mt-2 text-gray-500 text-left overflow-auto max-w-xs">{diagramCode}</pre>
                    </div>
                ) : svgContent ? (
                    <div
                        className="w-full h-full flex justify-center"
                        dangerouslySetInnerHTML={{ __html: svgContent }}
                    />
                ) : (
                    <div className="text-gray-400 text-center">
                        <Loader2 className="animate-spin mx-auto mb-2" />
                        <p>Waiting for diagram...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VisualizerPopup;
