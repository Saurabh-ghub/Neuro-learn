import React, { useEffect, useState, useRef } from 'react';
import mermaid from 'mermaid';
import { generateVisualizer } from '../services/api';
import { useLearning } from '../contexts/LearningContext';
import { Loader2, RefreshCw } from 'lucide-react';

mermaid.initialize({
    startOnLoad: true,
    theme: 'default',
    securityLevel: 'loose',
});

const VisualizerPanel = () => {
    const { currentChunk } = useLearning();
    const [diagramCode, setDiagramCode] = useState('');
    const [svgContent, setSvgContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const renderDiagram = async () => {
            if (diagramCode) {
                try {
                    setError(null);
                    // Generate a unique ID for each render to avoid caching issues
                    const id = `mermaid-${Date.now()}`;
                    const { svg } = await mermaid.render(id, diagramCode);
                    setSvgContent(svg);
                } catch (err) {
                    console.error("Mermaid Render Error:", err);
                    setError("Failed to render diagram. Syntax error likely.");
                    // Mermaid might leave a residual error element, we can try to ignore it or let it be.
                }
            }
        };

        renderDiagram();
    }, [diagramCode]);

    const handleGenerate = async () => {
        if (!currentChunk) return;
        setLoading(true);
        setSvgContent('');
        setError(null);
        try {
            const res = await generateVisualizer(currentChunk.text);
            setDiagramCode(res.mermaid);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 429) {
                const detail = err.response.data.detail;
                const match = detail.match(/retry in (\d+(\.\d+)?)s/);
                const waitTime = match ? Math.ceil(parseFloat(match[1])) : 60;
                alert(`Rate limit reached. Please wait ${waitTime} seconds before retrying.`);
            } else {
                alert('Failed to generate diagram');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">Visualizer</h3>
                <button
                    onClick={handleGenerate}
                    disabled={loading || !currentChunk}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                    title="Generate Diagram"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <RefreshCw size={20} />}
                </button>
            </div>

            <div className="flex-1 overflow-auto border rounded-lg p-4 bg-gray-50 flex items-center justify-center min-h-[300px]">
                {loading ? (
                    <div className="text-gray-400 flex flex-col items-center gap-2">
                        <Loader2 className="animate-spin" />
                        <p>Generating diagram...</p>
                    </div>
                ) : error ? (
                    <div className="text-red-500 text-center p-4">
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
                        <p>Click generate to visualize this section</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VisualizerPanel;
