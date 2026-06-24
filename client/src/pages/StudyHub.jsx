import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { UploadCloud, FileText, Send, Loader2, MessageSquare } from 'lucide-react';

const StudyHub = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  const [isUploading, setIsUploading] = useState(false);
  
  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isChatting, setIsChatting] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchDocs();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const fetchDocs = async () => {
    try {
      const res = await fetch(`/api/documents?userId=${user.uid}`);
      if (res.ok) setDocs(await res.json());
    } catch (e) {
      console.error('Failed to fetch docs', e);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', user.uid);

    setIsUploading(true);
    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const newDoc = await res.json();
        setDocs([...docs, newDoc]);
        selectDocument(newDoc);
      }
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setIsUploading(false);
    }
  };

  const selectDocument = (doc) => {
    setSelectedDoc(doc);
    setChatHistory([{ role: 'assistant', text: `Hi! I'm ready to answer questions about "${doc.name}".` }]);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedDoc) return;

    const newMessage = { role: 'user', text: chatInput };
    const currentHistory = [...chatHistory, newMessage];
    setChatHistory(currentHistory);
    setChatInput('');
    setIsChatting(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentId: selectedDoc.id,
          message: newMessage.text,
          chatHistory: currentHistory.slice(0, -1)
        })
      });
      const data = await res.json();
      setChatHistory([...currentHistory, { role: 'assistant', text: data.text }]);
    } catch (err) {
      console.error('Chat failed', err);
      setChatHistory([...currentHistory, { role: 'assistant', text: 'Error connecting to AI. Please try again.' }]);
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }} className="animate-fade-in">
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Study Hub</h1>
          <p style={{ color: 'var(--text-muted)' }}>Upload documents and unlock AI insights.</p>
        </div>
        
        <div>
          <input 
            type="file" 
            id="file-upload" 
            style={{ display: 'none' }} 
            onChange={handleFileUpload}
            accept=".txt,.pdf,.docx,.pptx"
          />
          <label 
            htmlFor="file-upload" 
            className="glass-button" 
            style={{ cursor: 'pointer', opacity: isUploading ? 0.7 : 1, pointerEvents: isUploading ? 'none' : 'auto' }}
          >
            {isUploading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
            {isUploading ? 'Analyzing AI...' : 'Upload Document'}
          </label>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        {/* Document List */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Your Documents</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {docs.map(doc => (
              <div 
                key={doc.id}
                onClick={() => selectDocument(doc)}
                style={{
                  padding: '1rem',
                  borderRadius: '8px',
                  background: selectedDoc?.id === doc.id ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(236,72,153,0.2))' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${selectedDoc?.id === doc.id ? 'var(--primary)' : 'var(--glass-border)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
              >
                <FileText size={18} color="var(--primary)" />
                <div style={{ overflow: 'hidden' }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(doc.uploadDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {docs.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', marginTop: '2rem' }}>
                Upload a document to begin.
              </p>
            )}
          </div>
        </div>

        {/* Document Viewer & Chat */}
        {selectedDoc ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1.5rem', height: '100%' }}>
            {/* Summary Area */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>{selectedDoc.name}</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>AI Extracted Insights</p>

              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: '0.5rem' }}>Short Summary</h4>
                <p style={{ lineHeight: 1.6 }}>{selectedDoc.shortSummary}</p>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ fontWeight: 600, color: 'var(--secondary)', marginBottom: '0.5rem' }}>Detailed Review</h4>
                <p style={{ lineHeight: 1.6 }}>{selectedDoc.detailedSummary}</p>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ fontWeight: 600, color: 'var(--success)', marginBottom: '0.5rem' }}>Key Concepts</h4>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {selectedDoc.keyConcepts?.map((concept, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid var(--success)' }}>
                      <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{concept.concept}</p>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{concept.definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chat Area */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={18} color="var(--primary)" />
                <h3 style={{ fontWeight: 600 }}>Ask AI</h3>
              </div>
              
              <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {chatHistory.map((msg, i) => (
                  <div key={i} style={{ 
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    background: msg.role === 'user' ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'var(--glass-bg)',
                    color: msg.role === 'user' ? 'white' : 'var(--text-color)',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    borderBottomRightRadius: msg.role === 'user' ? '0px' : '12px',
                    borderBottomLeftRadius: msg.role === 'assistant' ? '0px' : '12px',
                    maxWidth: '85%',
                    fontSize: '0.875rem',
                    lineHeight: 1.5,
                    border: msg.role === 'assistant' ? '1px solid var(--glass-border)' : 'none'
                  }}>
                    {msg.text}
                  </div>
                ))}
                {isChatting && (
                  <div style={{ alignSelf: 'flex-start', padding: '0.75rem', background: 'var(--glass-bg)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <Loader2 size={16} className="animate-spin" color="var(--primary)" />
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={sendMessage} style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)' }}>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    className="glass-input" 
                    placeholder="Ask a question..." 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    style={{ paddingRight: '2.5rem', borderRadius: '24px' }}
                  />
                  <button 
                    type="submit" 
                    disabled={isChatting || !chatInput.trim()}
                    style={{ 
                      position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)',
                      background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '50%',
                      width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', opacity: isChatting || !chatInput.trim() ? 0.5 : 1
                    }}
                  >
                    <Send size={14} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <div style={{ textAlign: 'center' }}>
              <FileText size={48} style={{ opacity: 0.5, margin: '0 auto 1rem auto' }} />
              <p>Select a document from the list to view its AI insights and chat with it.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyHub;
