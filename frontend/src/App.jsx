import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LearningProvider } from './contexts/LearningContext';
import UploadPage from './pages/UploadPage';
import LearningDashboard from './pages/LearningDashboard';

function App() {
    return (
        <LearningProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<UploadPage />} />
                    <Route path="/learn/:jobId" element={<LearningDashboard />} />
                </Routes>
            </Router>
        </LearningProvider>
    );
}

export default App;
