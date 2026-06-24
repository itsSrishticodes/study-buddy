import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { BrainCircuit, CheckCircle, XCircle, Award, ChevronRight } from 'lucide-react';

const Quizzes = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await fetch(`/api/documents?userId=${user.uid}`);
        if (res.ok) setDocs(await res.json());
      } catch (e) {
        console.error('Failed to fetch docs', e);
      }
    };
    fetchDocs();
  }, [user]);

  const startQuiz = (doc) => {
    setSelectedDoc(doc);
    if (doc.quiz && doc.quiz.length > 0) {
      setCurrentQuiz(doc.quiz);
      setCurrentQuestionIdx(0);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setScore(0);
      setQuizFinished(false);
    } else {
      setCurrentQuiz([]);
    }
  };

  const handleAnswer = (answerIndexOrValue) => {
    if (isAnswered) return;
    setSelectedAnswer(answerIndexOrValue);
    setIsAnswered(true);

    const correct = currentQuiz[currentQuestionIdx].answer;
    
    // For FITB (string match) or MCQ/TF (index match)
    if (typeof correct === 'string') {
      if (answerIndexOrValue.toLowerCase() === correct.toLowerCase()) setScore(prev => prev + 1);
    } else {
      if (answerIndexOrValue === correct) setScore(prev => prev + 1);
    }
  };

  const nextQuestion = async () => {
    if (currentQuestionIdx < currentQuiz.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      // Finish quiz and submit score
      setQuizFinished(true);
      setIsSubmitting(true);
      try {
        await fetch('/api/quizzes/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.uid,
            docId: selectedDoc.id,
            docName: selectedDoc.name,
            score: score + (isCorrectlyAnswered() ? 1 : 0), // Include last question score if correct
            totalQuestions: currentQuiz.length
          })
        });
      } catch (e) {
        console.error('Failed to submit quiz score', e);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const isCorrectlyAnswered = () => {
    const correct = currentQuiz[currentQuestionIdx].answer;
    if (typeof correct === 'string') {
      return selectedAnswer && selectedAnswer.toLowerCase() === correct.toLowerCase();
    }
    return selectedAnswer === correct;
  };

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Quiz Center</h1>
        <p style={{ color: 'var(--text-muted)' }}>Test your knowledge on uploaded documents.</p>
      </div>

      {!selectedDoc ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {docs.map(doc => (
            <div key={doc.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{doc.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                  {doc.quiz?.length || 0} questions available
                </p>
              </div>
              <button 
                className="glass-button" 
                style={{ width: '100%' }}
                onClick={() => startQuiz(doc)}
                disabled={!doc.quiz || doc.quiz.length === 0}
              >
                <BrainCircuit size={18} />
                Start Quiz
              </button>
            </div>
          ))}
          {docs.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
              Upload documents in the Study Hub to generate quizzes!
            </div>
          )}
        </div>
      ) : (
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          {quizFinished ? (
            <div className="animate-fade-in" style={{ textAlign: 'center' }}>
              <Award size={64} color="var(--primary)" style={{ margin: '0 auto 1.5rem auto' }} />
              <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1rem' }}>Quiz Completed!</h2>
              <p style={{ fontSize: '1.25rem', marginBottom: '2rem' }}>
                You scored <strong style={{ color: 'var(--primary)' }}>{score}</strong> out of {currentQuiz.length}.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="glass-button" onClick={() => startQuiz(selectedDoc)}>Retake Quiz</button>
                <button className="glass-button-secondary" onClick={() => setSelectedDoc(null)}>Choose Another Document</button>
              </div>
            </div>
          ) : currentQuiz?.length > 0 ? (
            <div style={{ width: '100%', maxWidth: '600px' }} className="animate-fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <span>Question {currentQuestionIdx + 1} of {currentQuiz.length}</span>
                <span>Score: {score}</span>
              </div>
              
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '2rem', lineHeight: 1.5 }}>
                {currentQuiz[currentQuestionIdx].question}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {currentQuiz[currentQuestionIdx].type === 'fitb' ? (
                  <input 
                    type="text" 
                    className="glass-input" 
                    placeholder="Type your answer here..."
                    disabled={isAnswered}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) handleAnswer(e.target.value.trim());
                    }}
                    onBlur={(e) => {
                      if (!isAnswered && e.target.value.trim()) handleAnswer(e.target.value.trim());
                    }}
                  />
                ) : (
                  currentQuiz[currentQuestionIdx].options.map((option, idx) => {
                    const isSelected = selectedAnswer === idx;
                    const isCorrect = currentQuiz[currentQuestionIdx].answer === idx;
                    
                    let bg = 'rgba(255,255,255,0.05)';
                    let border = 'var(--glass-border)';
                    
                    if (isAnswered) {
                      if (isCorrect) {
                        bg = 'rgba(16, 185, 129, 0.2)';
                        border = 'var(--success)';
                      } else if (isSelected && !isCorrect) {
                        bg = 'rgba(239, 68, 68, 0.2)';
                        border = 'var(--danger)';
                      }
                    } else if (isSelected) {
                      bg = 'rgba(99, 102, 241, 0.2)';
                      border = 'var(--primary)';
                    }

                    return (
                      <button 
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        disabled={isAnswered}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '1rem 1.5rem',
                          borderRadius: '12px',
                          background: bg,
                          border: `1px solid ${border}`,
                          color: 'var(--text-color)',
                          fontSize: '1rem',
                          cursor: isAnswered ? 'default' : 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        {option}
                        {isAnswered && isCorrect && <CheckCircle size={20} color="var(--success)" />}
                        {isAnswered && isSelected && !isCorrect && <XCircle size={20} color="var(--danger)" />}
                      </button>
                    )
                  })
                )}
              </div>

              {isAnswered && (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="glass-button" onClick={nextQuestion} disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : currentQuestionIdx === currentQuiz.length - 1 ? 'Finish Quiz' : 'Next Question'}
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <p>No questions could be generated for this document.</p>
              <button className="glass-button-secondary" style={{ marginTop: '1rem' }} onClick={() => setSelectedDoc(null)}>Back to Documents</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Quizzes;
