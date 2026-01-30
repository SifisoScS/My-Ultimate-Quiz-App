import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QuizProvider } from './contexts/QuizContext';
import { QuizSetup } from './pages/QuizSetup';
import { Quiz } from './pages/Quiz';
import { Results } from './pages/Results';

function App() {
  return (
    <QuizProvider>
      <Router>
        <Routes>
          <Route path="/" element={<QuizSetup />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </Router>
    </QuizProvider>
  );
}

export default App;
