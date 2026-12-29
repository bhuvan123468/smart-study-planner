import React, { useState, useEffect } from 'react';
import axios from '../api';

function Notebook({ getAuthConfig }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState(null); // note object or null
  const [searchQuery, setSearchQuery] = useState('');
  const [editorData, setEditorData] = useState({ title: '', content: '', subject: 'General' });
  const [saveStatus, setSaveStatus] = useState('Saved'); // 'Saved' | 'Unsaved' | 'Saving'
  const [editorView, setEditorView] = useState('split'); // 'editor' | 'split' | 'preview'
  const [copySuccess, setCopySuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const NOTES_API = '/notes';

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchNotes = async (selectId = null) => {
    try {
      const response = await axios.get(NOTES_API, getAuthConfig());
      // Sort notes so pinned stay on top, then by updated time
      const sorted = [...response.data].sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return b.isPinned - a.isPinned;
        }
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
      setNotes(sorted);
      
      if (selectId) {
        const found = sorted.find(n => n._id === selectId);
        if (found) {
          setSelectedNote(found);
          setEditorData({
            title: found.title,
            content: found.content,
            subject: found.subject
          });
        }
      }
    } catch (err) {
      console.error('Error fetching notes:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectNoteForEdit = (note) => {
    setSelectedNote(note);
    setEditorData({
      title: note.title,
      content: note.content,
      subject: note.subject
    });
    setSaveStatus('Saved');
    setEditorView('split'); // Go directly to split mode
    setIsEditing(true);
  };

  const handleCreateNote = async () => {
    try {
      const response = await axios.post(
        NOTES_API, 
        { title: 'Untitled Note', content: '', subject: 'General', isPinned: false }, 
        getAuthConfig()
      );
      // Fetch notes and select the newly created note immediately, entering edit mode
      await fetchNotes(response.data._id);
      setEditorView('split');
      setIsEditing(true);
    } catch (err) {
      console.error('Error creating note:', err);
    }
  };

  const handleSaveNote = async () => {
    if (!selectedNote) return;
    setSaveStatus('Saving');
    try {
      const response = await axios.put(
        `${NOTES_API}/${selectedNote._id}`,
        { ...editorData, isPinned: selectedNote.isPinned },
        getAuthConfig()
      );
      setSaveStatus('Saved');
      
      const updatedNotes = notes.map(n => n._id === selectedNote._id ? response.data : n);
      const sorted = [...updatedNotes].sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return b.isPinned - a.isPinned;
        }
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
      setNotes(sorted);
      setSelectedNote(response.data);
    } catch (err) {
      console.error('Error updating note:', err);
      setSaveStatus('Unsaved');
    }
  };

  const handleTogglePin = async () => {
    if (!selectedNote) return;
    const nextPinState = !selectedNote.isPinned;
    try {
      const response = await axios.put(
        `${NOTES_API}/${selectedNote._id}`,
        { ...editorData, isPinned: nextPinState },
        getAuthConfig()
      );
      
      const updatedNotes = notes.map(n => n._id === selectedNote._id ? response.data : n);
      const sorted = [...updatedNotes].sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return b.isPinned - a.isPinned;
        }
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
      setNotes(sorted);
      setSelectedNote(response.data);
    } catch (err) {
      console.error('Error toggling note pin:', err);
    }
  };

  const handleTogglePinForNote = async (note, e) => {
    if (e) e.stopPropagation();
    const nextPinState = !note.isPinned;
    try {
      const response = await axios.put(
        `${NOTES_API}/${note._id}`,
        { title: note.title, content: note.content, subject: note.subject, isPinned: nextPinState },
        getAuthConfig()
      );
      
      const updatedNotes = notes.map(n => n._id === note._id ? response.data : n);
      const sorted = [...updatedNotes].sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return b.isPinned - a.isPinned;
        }
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
      setNotes(sorted);
      if (selectedNote?._id === note._id) {
        setSelectedNote(response.data);
      }
    } catch (err) {
      console.error('Error toggling note pin on card:', err);
    }
  };

  const handleDeleteNote = async () => {
    if (!selectedNote) return;
    if (!window.confirm(`Are you sure you want to delete "${selectedNote.title || 'Untitled Note'}"?`)) return;
    
    try {
      await axios.delete(`${NOTES_API}/${selectedNote._id}`, getAuthConfig());
      const remainingNotes = notes.filter(n => n._id !== selectedNote._id);
      setNotes(remainingNotes);
      setSelectedNote(null);
      setIsEditing(false);
    } catch (err) {
      console.error('Error deleting note:', err);
    }
  };

  const handleInputChange = (e) => {
    setEditorData({
      ...editorData,
      [e.target.name]: e.target.value
    });
    setSaveStatus('Unsaved');
  };

  const handleCopyNote = () => {
    if (!editorData.content) return;
    navigator.clipboard.writeText(editorData.content);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 1500);
  };

  const handleBackToNotes = async () => {
    if (saveStatus === 'Unsaved') {
      await handleSaveNote();
    }
    setIsEditing(false);
  };

  const insertMarkdown = (syntax) => {
    const textarea = document.getElementById('note-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    
    let before = text.substring(0, start);
    let after = text.substring(end, text.length);
    let selected = text.substring(start, end);
    
    let replacement = '';
    if (syntax === 'bold') {
      replacement = `**${selected || 'bold text'}**`;
    } else if (syntax === 'italic') {
      replacement = `*${selected || 'italic text'}*`;
    } else if (syntax === 'h1') {
      replacement = `# ${selected || 'Header'}`;
    } else if (syntax === 'h2') {
      replacement = `## ${selected || 'Subheader'}`;
    } else if (syntax === 'list') {
      replacement = `- ${selected || 'List item'}`;
    }

    const newContent = before + replacement + after;
    setEditorData({ ...editorData, content: newContent });
    setSaveStatus('Unsaved');
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    }, 0);
  };

  const getWordCount = () => {
    const text = editorData.content.trim();
    if (!text) return 0;
    return text.split(/\s+/).length;
  };

  const getReadingTime = () => {
    const wpm = 200;
    const words = getWordCount();
    return Math.max(1, Math.ceil(words / wpm));
  };

  const renderMarkdown = (text) => {
    if (!text) return <p className="text-secondary italic">This note is empty.</p>;

    const cleanText = text.replace(/\r/g, "");

    let escaped = cleanText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    let parsed = escaped
      .replace(/^### (.*$)/gim, '<h4 class="text-dark fw-bold mt-2">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 class="text-dark mt-3 mb-2 fw-bold">$1</h3>')
      .replace(/^# (.*$)/gim, '<h2 class="text-dark border-bottom pb-2 mt-4 mb-3 fw-bold">$1</h2>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/^- (.*$)/gim, '<li class="text-dark ms-3">$1</li>')
      .replace(/\n/g, '<br />');

    return (
      <div 
        className="markdown-preview text-dark" 
        style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}
        dangerouslySetInnerHTML={{ __html: parsed }} 
      />
    );
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <div className="text-center text-secondary py-5">Loading notebook...</div>;
  }

  return (
    <div className="w-100">
      {!isEditing ? (
        /* GRID VIEW: Gallery layout with Docket sidebar panel */
        <div className="d-flex w-100 flex-column flex-md-row gap-3" style={{ minHeight: '600px' }}>
          {/* Docket Sidebar Panel */}
          <div className="docket-sidebar d-none d-md-flex">
            <button 
              className="docket-btn-add" 
              onClick={handleCreateNote}
              title="Add Note"
            >
              +
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-grow-1 p-2">
            <div className="d-flex flex-column gap-4">
              {/* Header and Search Filters */}
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                <div className="d-flex align-items-center gap-3">
                  <h3 className="text-dark m-0 fw-bold">Notes</h3>
                  {/* Mobile Add Button */}
                  <button 
                    className="btn btn-primary-custom d-md-none btn-sm px-3 rounded-pill"
                    onClick={handleCreateNote}
                  >
                    + Add Note
                  </button>
                </div>
                <div style={{ maxWidth: '350px', width: '100%' }}>
                  <div className="input-group">
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Search note content or subject..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Colorful Card Grid */}
              <div className="row g-4">
                {filteredNotes.length === 0 ? (
                  <div className="col-12 text-center text-secondary py-5">
                    <div className="dashed-card p-5 max-w-sm mx-auto" style={{ maxWidth: '400px' }}>
                      <span className="display-4 opacity-50 mb-3 d-block">📓</span>
                      <h4 className="text-dark fw-bold mb-2">No Notes Found</h4>
                      <p className="text-secondary small mb-4">
                        Add a new note to start building your knowledge base.
                      </p>
                      <button 
                        className="btn btn-primary-custom px-4"
                        onClick={handleCreateNote}
                      >
                        Create Note
                      </button>
                    </div>
                  </div>
                ) : (
                  filteredNotes.map((note, idx) => (
                    <div className="col-12 col-md-6 col-lg-4" key={note._id}>
                      <div 
                        className={`docket-note-card docket-card-${idx % 6}`}
                        onClick={() => selectNoteForEdit(note)}
                      >
                        {/* Top Section: Subject Tag & Star Pin Button */}
                        <div className="d-flex justify-content-between align-items-start w-100">
                          <span 
                            className="badge rounded-pill bg-dark bg-opacity-10 text-dark fw-bold px-3 py-2"
                            style={{ fontSize: '10px', border: '1px solid rgba(0, 0, 0, 0.15)' }}
                          >
                            {note.subject}
                          </span>

                          <button 
                            className="docket-btn-circle d-flex align-items-center justify-content-center"
                            onClick={(e) => handleTogglePinForNote(note, e)}
                            title={note.isPinned ? "Unpin Note" : "Pin Note"}
                            style={{ 
                              backgroundColor: '#000000',
                              color: note.isPinned ? '#FACC15' : '#ffffff',
                              opacity: note.isPinned ? 1 : 0.6 
                            }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill={note.isPinned ? "#FACC15" : "none"} stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                            </svg>
                          </button>
                        </div>

                        {/* Middle Section: Title & Content Preview */}
                        <div className="w-100 my-2">
                          <h4 className="fw-bold m-0 text-truncate" style={{ letterSpacing: '-0.02em', fontSize: '1.25rem' }}>
                            {note.title || 'Untitled Note'}
                          </h4>
                          <p className="small m-0 text-truncate mt-2" style={{ fontSize: '12px' }}>
                            {note.content ? note.content.replace(/[#*_-]/g, '') : 'No additional content'}
                          </p>
                        </div>

                        {/* Bottom Section: Last Updated Date & Edit Pencil Button */}
                        <div className="d-flex justify-content-between align-items-center w-100">
                          <span className="small font-monospace" style={{ fontSize: '11px', fontWeight: 600 }}>
                            {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>

                          <button 
                            className="docket-btn-circle d-flex align-items-center justify-content-center"
                            onClick={(e) => {
                              e.stopPropagation();
                              selectNoteForEdit(note);
                            }}
                            title="Edit Note"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                              <path d="M12 20h9"></path>
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* FULL-SCREEN IMMERSIVE EDITOR TAKEOVER VIEW */
        <div className="glass-panel p-4 w-100 d-flex flex-column" style={{ minHeight: '620px' }}>
          {selectedNote && (
            <div className="d-flex flex-column h-100 flex-grow-1">
              
              {/* Immersive Toolbar & Navigation Row */}
              <div className="d-flex flex-column flex-lg-row gap-3 justify-content-between align-items-lg-center border-bottom pb-3 mb-4 border-secondary border-opacity-25">
                
                {/* Escape Path */}
                <div>
                  <button 
                    className="btn btn-outline-secondary btn-sm px-3 rounded-pill fw-bold text-uppercase"
                    onClick={handleBackToNotes}
                    style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}
                  >
                    ← Back to Notes
                  </button>
                </div>

                {/* Status Indicator, Subject Select & Actions */}
                <div className="d-flex align-items-center gap-3 flex-wrap justify-content-lg-end">
                  
                  {/* Subject Tag Selector */}
                  <div style={{ minWidth: '130px' }}>
                    <select 
                      className="form-select form-select-sm"
                      name="subject"
                      value={editorData.subject}
                      onChange={handleInputChange}
                    >
                      <option value="General">General</option>
                      <option value="Biology">Biology</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Physics">Physics</option>
                      <option value="History">History</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Computer Science">Computer Science</option>
                    </select>
                  </div>

                  {/* Pulsing Sync Status Dot */}
                  <div className="d-flex align-items-center gap-2 px-2">
                    <span className={`status-dot ${saveStatus === 'Saved' || saveStatus === 'Saving' ? 'saved' : 'unsaved'}`}></span>
                    <span className="text-secondary small fw-bold" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>
                      {saveStatus === 'Saving' && 'SAVING...'}
                      {saveStatus === 'Saved' && 'SAVED'}
                      {saveStatus === 'Unsaved' && 'UNSAVED'}
                    </span>
                  </div>

                  {/* Pin/Unpin */}
                  <button 
                    className={`btn btn-sm ${selectedNote.isPinned ? 'btn-warning text-dark' : 'btn-outline-warning'} rounded-pill`}
                    onClick={handleTogglePin}
                    style={{ fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    {selectedNote.isPinned ? '★ PINNED' : '☆ PIN'}
                  </button>
                  
                  {/* Copy */}
                  <button 
                    className="btn btn-sm btn-outline-info rounded-pill"
                    onClick={handleCopyNote}
                    style={{ fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    {copySuccess ? 'COPIED!' : 'COPY'}
                  </button>

                  {/* Edit View Mode Selector */}
                  <div className="btn-group btn-group-sm rounded-pill overflow-hidden" style={{ border: '1px solid rgba(42, 52, 57, 0.15)' }}>
                    <button 
                      type="button" 
                      className={`btn btn-sm px-3 border-0 rounded-0 ${editorView === 'editor' ? 'btn-success text-white' : 'btn-light text-dark'}`}
                      onClick={() => setEditorView('editor')}
                      style={{ fontSize: '0.7rem', fontWeight: 600 }}
                    >
                      WRITE
                    </button>
                    <button 
                      type="button" 
                      className={`btn btn-sm px-3 border-0 rounded-0 ${editorView === 'split' ? 'btn-success text-white' : 'btn-light text-dark'}`}
                      onClick={() => setEditorView('split')}
                      style={{ fontSize: '0.7rem', fontWeight: 600 }}
                    >
                      SPLIT
                    </button>
                    <button 
                      type="button" 
                      className={`btn btn-sm px-3 border-0 rounded-0 ${editorView === 'preview' ? 'btn-success text-white' : 'btn-light text-dark'}`}
                      onClick={() => setEditorView('preview')}
                      style={{ fontSize: '0.7rem', fontWeight: 600 }}
                    >
                      PREVIEW
                    </button>
                  </div>

                  {/* Manual Save */}
                  <button 
                    className="btn btn-sm btn-success rounded-pill px-3"
                    onClick={handleSaveNote}
                    disabled={saveStatus === 'Saved' || saveStatus === 'Saving'}
                    style={{ fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    SAVE
                  </button>
                  
                  {/* Delete */}
                  <button 
                    className="btn btn-sm btn-outline-danger rounded-pill"
                    onClick={handleDeleteNote}
                    style={{ fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    DELETE
                  </button>
                </div>
              </div>

              {/* Large Immersive Note Title Input */}
              <div className="mb-3">
                <input 
                  type="text" 
                  name="title"
                  className="form-control border-0 bg-transparent text-dark fs-3 fw-bold px-0 focus:outline-none"
                  style={{ boxShadow: 'none', background: 'transparent !important', borderBottom: '1px solid var(--panel-border)' }}
                  placeholder="Note Title"
                  value={editorData.title}
                  onChange={handleInputChange}
                  disabled={editorView === 'preview'}
                />
              </div>

              {/* Markdown Toolbar Formatting Helper */}
              {editorView !== 'preview' && (
                <div className="md-toolbar py-2 px-3 rounded mb-3">
                  <button type="button" className="md-toolbar-btn me-2" onClick={() => insertMarkdown('h1')}>H1</button>
                  <button type="button" className="md-toolbar-btn me-2" onClick={() => insertMarkdown('h2')}>H2</button>
                  <button type="button" className="md-toolbar-btn me-2" onClick={() => insertMarkdown('bold')}>BOLD</button>
                  <button type="button" className="md-toolbar-btn me-2" onClick={() => insertMarkdown('italic')}>ITALIC</button>
                  <button type="button" className="md-toolbar-btn" onClick={() => insertMarkdown('list')}>LIST</button>
                </div>
              )}

              {/* Distraction-free Writing Area vs Markdown Preview */}
              <div className="d-flex flex-column flex-lg-row gap-4 flex-grow-1 mb-4" style={{ minHeight: '400px' }}>
                {/* TEXTAREA WRITER */}
                {(editorView === 'editor' || editorView === 'split') && (
                  <div className="flex-grow-1 d-flex flex-column" style={{ flexBasis: 0 }}>
                    <textarea 
                      id="note-textarea"
                      name="content"
                      className="form-control border-0 bg-transparent text-dark px-2 notebook-paper-bg rounded-4 flex-grow-1"
                      style={{ 
                        boxShadow: 'none', 
                        background: 'transparent !important', 
                        height: '100%', 
                        minHeight: '380px', 
                        resize: 'none',
                        fontSize: '1rem'
                      }}
                      placeholder="Start taking notes here using Markdown formatting:&#10;# Header&#10;## Subheader&#10;**bold text**&#10;*italic text*&#10;- Bullet point..."
                      value={editorData.content}
                      onChange={handleInputChange}
                    ></textarea>
                  </div>
                )}

                {/* SPLIT SCREEN DIVIDER LINE */}
                {editorView === 'split' && (
                  <div className="d-none d-lg-block" style={{ width: '1px', backgroundColor: 'rgba(42, 52, 57, 0.08)' }}></div>
                )}

                {/* LIVE PREVIEW AREA */}
                {(editorView === 'split' || editorView === 'preview') && (
                  <div 
                    className="flex-grow-1 p-4 rounded-4 bg-dark bg-opacity-25 overflow-y-auto" 
                    style={{ flexBasis: 0, minHeight: '380px', maxHeight: '500px' }}
                  >
                    {renderMarkdown(editorData.content)}
                  </div>
                )}
              </div>

              {/* Immersive Footer Details */}
              <div className="d-flex justify-content-between align-items-center border-top pt-3 border-secondary border-opacity-10 text-secondary small">
                <span>Markdown formatting is supported</span>
                <span className="fw-bold">{getWordCount()} words | {getReadingTime()} min read</span>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Notebook;
