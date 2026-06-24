import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Layers, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Flashcards = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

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

  const startFlashcards = (doc) => {
    setSelectedDoc(doc);
    if (doc.flashcards && doc.flashcards.length > 0) {
      setCards(doc.flashcards);
      setCurrentIndex(0);
      setIsFlipped(false);
    } else {
      setCards([]);
    }
  };

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Flashcards</h1>
        <p style={{ color: 'var(--text-muted)' }}>Memorize key concepts with interactive flashcards.</p>
      </div>

      {!selectedDoc ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {docs.map(doc => (
            <div key={doc.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{doc.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                  {doc.flashcards?.length || 0} cards available
                </p>
              </div>
              <button 
                className="glass-button" 
                style={{ width: '100%', background: 'linear-gradient(135deg, var(--secondary), var(--primary))' }}
                onClick={() => startFlashcards(doc)}
                disabled={!doc.flashcards || doc.flashcards.length === 0}
              >
                <Layers size={18} />
                Study Flashcards
              </button>
            </div>
          ))}
          {docs.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
              Upload documents in the Study Hub to generate flashcards!
            </div>
          )}
        </div>
      ) : (
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          {cards.length > 0 ? (
            <div style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              
              {/* 3D Flip Card Container */}
              <div 
                style={{ 
                  width: '100%', 
                  height: '350px', 
                  perspective: '1000px',
                  marginBottom: '2rem',
                  cursor: 'pointer'
                }}
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <motion.div
                  initial={false}
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                  style={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    transformStyle: 'preserve-3d'
                  }}
                >
                  {/* Front */}
                  <div style={{
                    position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden',
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '24px',
                    display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                    padding: '2rem', textAlign: 'center',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                  }}>
                    <span style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Front</span>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>{cards[currentIndex].front}</h2>
                    <p style={{ position: 'absolute', bottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Click to flip</p>
                  </div>

                  {/* Back */}
                  <div style={{
                    position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden',
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(236,72,153,0.1))',
                    border: '1px solid var(--primary)',
                    borderRadius: '24px',
                    display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                    padding: '2rem', textAlign: 'center',
                    transform: 'rotateY(180deg)',
                    boxShadow: '0 10px 30px rgba(99,102,241,0.2)'
                  }}>
                    <span style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: 600 }}>Back (Answer)</span>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 500, lineHeight: 1.6 }}>{cards[currentIndex].back}</h2>
                  </div>
                </motion.div>
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', width: '100%', justifyContent: 'center' }}>
                <button 
                  className="glass-button-secondary" 
                  onClick={prevCard} 
                  disabled={currentIndex === 0}
                  style={{ opacity: currentIndex === 0 ? 0.5 : 1, padding: '0.75rem' }}
                >
                  <ChevronLeft size={24} />
                </button>

                <span style={{ fontWeight: 600, fontSize: '1.125rem' }}>
                  {currentIndex + 1} / {cards.length}
                </span>

                <button 
                  className="glass-button-secondary" 
                  onClick={nextCard} 
                  disabled={currentIndex === cards.length - 1}
                  style={{ opacity: currentIndex === cards.length - 1 ? 0.5 : 1, padding: '0.75rem' }}
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              <div style={{ marginTop: '2rem' }}>
                <button className="glass-button-secondary" style={{ fontSize: '0.875rem' }} onClick={() => setSelectedDoc(null)}>
                  <RotateCcw size={16} style={{ marginRight: '0.5rem' }}/>
                  Change Document
                </button>
              </div>
            </div>
          ) : (
             <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <p>No flashcards could be generated for this document.</p>
              <button className="glass-button-secondary" style={{ marginTop: '1rem' }} onClick={() => setSelectedDoc(null)}>Back to Documents</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Flashcards;
