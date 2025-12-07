import React, { useState } from 'react';
import { generateQuiz } from '../services/api';
import { useLearning } from '../contexts/LearningContext';
import { Loader2, HelpCircle, CheckCircle, XCircle } from 'lucide-react';

const QuizInterface = () => {
    const { currentChunk } = useLearning();
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedOption, setSelectedOption] = useState(null);
    const [showResult, setShowResult] = useState(false);

    const handleGenerate = async () => {
        if (!currentChunk) return;
        setLoading(true);
        setQuiz(null);
        setSelectedOption(null);
        setShowResult(false);

        try {
            const res = await generateQuiz(currentChunk.text);
            setQuiz(res);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 429) {
                const detail = err.response.data.detail;
                const match = detail.match(/retry in (\d+(\.\d+)?)s/);
                const waitTime = match ? Math.ceil(parseFloat(match[1])) : 60;
                alert(`Rate limit reached. Please wait ${waitTime} seconds before retrying.`);
            } else {
                alert('Failed to generate quiz');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleOptionClick = (option) => {
        if (showResult) return;
        setSelectedOption(option);
        setShowResult(true);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <HelpCircle size={20} className="text-purple-500" />
                    Socratic Quiz
                </h3>
                <button
                    onClick={handleGenerate}
                    disabled={loading || !currentChunk}
                    className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 transition-colors"
                >
                    {loading ? 'Generating...' : 'New Question'}
                </button>
            </div>

            {loading && (
                <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin text-purple-500" size={32} />
                </div>
            )}

            {!loading && quiz && (
                <div className="space-y-4">
                    <p className="font-medium text-gray-800">{quiz.question}</p>
                    <div className="space-y-2">
                        {quiz.options.map((option, idx) => {
                            const isSelected = selectedOption === option;
                            const isCorrect = option === quiz.correct_answer;
                            let btnClass = "w-full text-left p-3 rounded-lg border transition-all ";

                            if (showResult) {
                                if (isCorrect) btnClass += "bg-green-100 border-green-500 text-green-800";
                                else if (isSelected) btnClass += "bg-red-100 border-red-500 text-red-800";
                                else btnClass += "bg-gray-50 border-gray-200 opacity-50";
                            } else {
                                btnClass += "hover:bg-purple-50 hover:border-purple-300 border-gray-200";
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleOptionClick(option)}
                                    className={btnClass}
                                    disabled={showResult}
                                >
                                    <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                                    {option}
                                </button>
                            );
                        })}
                    </div>

                    {showResult && (
                        <div className={`mt-4 p-4 rounded-lg ${selectedOption === quiz.correct_answer ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                            <div className="flex items-center gap-2 font-bold mb-1">
                                {selectedOption === quiz.correct_answer ? (
                                    <><CheckCircle size={18} /> Correct!</>
                                ) : (
                                    <><XCircle size={18} /> Incorrect</>
                                )}
                            </div>
                            <p className="text-sm">{quiz.explanation}</p>
                        </div>
                    )}
                </div>
            )}

            {!loading && !quiz && (
                <div className="text-center text-gray-400 py-8">
                    Test your understanding of this section
                </div>
            )}
        </div>
    );
};

export default QuizInterface;
