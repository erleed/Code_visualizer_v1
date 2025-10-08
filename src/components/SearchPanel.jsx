import { useState, useEffect } from 'react';

const NODE_TYPE_LABELS = {
  regularFunction: 'Regular Function',
  eventHandler: 'Event Handler',
  onSubmit: 'onSubmit'
};

function SearchPanel({ visualizationData, onNodeSelect, isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredResults, setFilteredResults] = useState([]);
  const [showFunctions, setShowFunctions] = useState(true);
  const [showHandlers, setShowHandlers] = useState(true);
  const [showOnSubmit, setShowOnSubmit] = useState(true);

  useEffect(() => {
    if (!visualizationData || !visualizationData.nodes) {
      setFilteredResults([]);
      return;
    }

    if (!searchQuery.trim()) {
      setFilteredResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = visualizationData.nodes.filter(node => {
      const data = node.data?.originalData;
      if (!data) return false;

      // Filter by type
      if (node.type === 'regularFunction' && !showFunctions) return false;
      if (node.type === 'eventHandler' && !showHandlers) return false;
      if (node.type === 'onSubmit' && !showOnSubmit) return false;

      // Search by label, object name, event type, and function name
      const label = node.data?.label;
      const name = data?.name;
      const searchableText = [
        label,
        name,
        data?.objectName,
        data?.eventType
      ].filter(Boolean).join(' ').toLowerCase();

      return searchableText.includes(query);
    });

    setFilteredResults(results);
  }, [searchQuery, visualizationData, showFunctions, showHandlers, showOnSubmit]);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setFilteredResults([]);
    }
  }, [isOpen]);

  // Global Escape key handler
  useEffect(() => {
    if (!isOpen) return;

    const handleEscapeKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscapeKey);

    return () => {
      window.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, onClose]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && filteredResults.length > 0) {
      handleSelectNode(filteredResults[0]);
    }
  };

  const handleSelectNode = (node) => {
    onNodeSelect(node);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="search-backdrop" onClick={onClose} />
      <div className={`search-panel ${isOpen ? 'open' : ''}`}>
        <div className="search-panel-header">
          <h3>Search Functions</h3>
          <button className="search-close-btn" onClick={onClose} aria-label="Close search">
            ✕
          </button>
        </div>
        <div className="search-panel-filters">
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={showFunctions}
              onChange={(e) => setShowFunctions(e.target.checked)}
            />
            <span>Regular Functions</span>
          </label>
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={showHandlers}
              onChange={(e) => setShowHandlers(e.target.checked)}
            />
            <span>Event Handlers</span>
          </label>
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={showOnSubmit}
              onChange={(e) => setShowOnSubmit(e.target.checked)}
            />
            <span>onSubmit</span>
          </label>
        </div>
        <div className="search-panel-content">
          <input
            type="text"
            className="search-input"
            placeholder="Search functions and handlers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
          <div className="search-results-info">
            {searchQuery && `${filteredResults.length} result${filteredResults.length !== 1 ? 's' : ''} found`}
          </div>
          <div className="search-results">
            {filteredResults.map(node => {
              const data = node.data?.originalData;
              return (
                <div
                  key={node.id}
                  className="search-result-item"
                  onClick={() => handleSelectNode(node)}
                >
                  <span className={`node-type-badge node-type-${node.type}`}>
                    {NODE_TYPE_LABELS[node.type] || node.type}
                  </span>
                  <div className="search-result-label">{node.data?.label}</div>
                  {data?.objectName && (
                    <div className="search-result-meta">Object: {data.objectName}</div>
                  )}
                  {data?.eventType && (
                    <div className="search-result-meta">Event: {data.eventType}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

export default SearchPanel;
