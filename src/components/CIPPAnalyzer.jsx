import { useState, useRef } from 'react'
import { generateCIPPAnalysis } from '@/server/cipp-analysis'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

const CIPP_COLORS = {
  Context: '#10b981',
  Input: '#3b82f6',
  Process: '#f59e0b',
  Product: '#ef4444',
  Neutral: '#6b7280',
}

export function CIPPAnalyzer() {
  const [documents, setDocuments] = useState([])
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [selectedFilters, setSelectedFilters] = useState({
    Context: true,
    Input: true,
    Process: true,
    Product: true,
    Neutral: true,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState({})
  const [history, setHistory] = useState([])
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)
  const resultsRef = useRef(null)

  const handleFileUpload = (e) => {
    const files = e.target.files
    if (files) {
      const newDocs = Array.from(files).map((file) => ({
        id: `${file.name}-${Date.now()}`,
        name: file.name,
        file: file,
        url: URL.createObjectURL(file),
        uploadedAt: new Date().toLocaleString(),
      }))
      setDocuments([...documents, ...newDocs])
      if (newDocs.length > 0) {
        setSelectedDoc(newDocs[0].id)
      }
    }
  }

  const handleGenerateAnalysis = async () => {
    if (!selectedDoc) {
      setError('Please select a document')
      return
    }

    const doc = documents.find((d) => d.id === selectedDoc)
    if (!doc) {
      setError('Document not found')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const authToken = localStorage.getItem('authToken') || import.meta.env.VITE_AUTH_TOKEN
      if (!authToken) {
        setError('Authentication token not found. Please set VITE_AUTH_TOKEN in .env.local')
        setLoading(false)
        return
      }

      const response = await generateCIPPAnalysis({
        docUrl: doc.url,
        authToken,
      })

      if (response.success) {
        setResults({ ...results, [selectedDoc]: response })
        setHistory([
          {
            id: `history-${Date.now()}`,
            docName: doc.name,
            timestamp: new Date().toLocaleString(),
            componentCount: response.llmResult?.length || 0,
          },
          ...history,
        ])
      } else {
        setError(response.error || 'Analysis failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (category) => {
    setSelectedFilters({
      ...selectedFilters,
      [category]: !selectedFilters[category],
    })
  }

  const handleExportPDF = async () => {
    if (!resultsRef.current) {
      setError('No results to export')
      return
    }

    try {
      const currentDoc = documents.find((d) => d.id === selectedDoc)
      const element = resultsRef.current

      // Create canvas from HTML element
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
      })

      // Calculate dimensions
      const imgWidth = 210 // A4 width in mm
      const pageHeight = 297 // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4')
      let position = 0

      // Add header
      pdf.setFontSize(14)
      pdf.text('CIPP Analysis Report', 15, 20)
      pdf.setFontSize(10)
      pdf.text(`Document: ${currentDoc?.name || 'Unknown'}`, 15, 28)
      pdf.text(`Date: ${new Date().toLocaleString()}`, 15, 35)
      pdf.text(`Total Components: ${currentResult.llmResult.length}`, 15, 42)
      
      position = 50

      // Add image
      const imgData = canvas.toDataURL('image/png')
      while (heightLeft >= 0) {
        const h = heightLeft > pageHeight ? pageHeight : heightLeft
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, h)
        heightLeft -= pageHeight
        position = h
        if (heightLeft > 0) {
          pdf.addPage()
          position = 0
        }
      }

      // Save PDF
      const filename = `CIPP-Analysis-${currentDoc?.name?.replace('.pdf', '')}-${new Date().toISOString().split('T')[0]}.pdf`
      pdf.save(filename)
    } catch (err) {
      setError('Failed to export PDF: ' + (err instanceof Error ? err.message : 'Unknown error'))
    }
  }

  const currentDoc = documents.find((d) => d.id === selectedDoc)
  const currentResult = selectedDoc ? results[selectedDoc] : null
  const filteredResults = currentResult
    ? currentResult.llmResult
        .filter((item) => selectedFilters[item.category])
        .filter((item) =>
          searchQuery === ''
            ? true
            : item.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
              item.category.toLowerCase().includes(searchQuery.toLowerCase())
        )
    : []

  return (
    <div className="cipp-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="upload-section">
          <button
            className="upload-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            📤 Upload PDF
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
        </div>

        {/* Documents Section */}
        <div className="documents-section">
          <h3>Documents</h3>
          <div className="documents-list">
            {documents.length === 0 ? (
              <p className="empty-state">No documents uploaded</p>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  className={`document-item ${selectedDoc === doc.id ? 'active' : ''}`}
                  onClick={() => setSelectedDoc(doc.id)}
                  title={doc.name}
                >
                  {doc.name.substring(0, 25)}
                  {doc.name.length > 25 ? '...' : ''}
                </div>
              ))
            )}
          </div>
        </div>

        {/* CIPP Components Filter */}
        <div className="cipp-components-section">
          <h3>CIPP Components</h3>
          <div className="filter-list">
            {Object.entries(CIPP_COLORS).map(([category, color]) => (
              <label key={category} className="filter-item">
                <input
                  type="checkbox"
                  checked={selectedFilters[category]}
                  onChange={() => handleFilterChange(category)}
                />
                <span className="checkbox-custom" style={{ borderColor: color }}>
                  {selectedFilters[category] && <span className="checkmark" style={{ backgroundColor: color }}>✓</span>}
                </span>
                <span className="label-text">{category}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          className="generate-btn"
          onClick={handleGenerateAnalysis}
          disabled={loading || !selectedDoc}
        >
          {loading ? '⏳ Generating...' : '🚀 Generate'}
        </button>

        {/* History Section */}
        <div className="history-section">
          <h3>History</h3>
          <div className="history-list">
            {history.length === 0 ? (
              <p className="empty-state">No analysis yet</p>
            ) : (
              history.map((item) => (
                <div key={item.id} className="history-item">
                  <p className="history-name">{item.docName}</p>
                  <p className="history-time">{item.timestamp}</p>
                  <p className="history-count">{item.componentCount} components</p>
                </div>
              ))
            )}
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}
      </div>

      {/* Main Content */}
      <div className="main-content">
        {currentDoc ? (
          <div className="content-wrapper">
            {/* PDF Viewer */}
            <div className="pdf-viewer">
              <div className="pdf-header">
                <h2>{currentDoc.name}</h2>
                <button className="pdf-action">🔍 Search</button>
              </div>
              <iframe
                src={currentDoc.url}
                className="pdf-frame"
                title="PDF Viewer"
              />
            </div>

            {/* Results Panel */}
            {currentResult && (
              <div className="results-panel">
                <div className="results-header">
                  <h3>Analysis Results</h3>
                  <button className="export-btn" onClick={handleExportPDF} title="Export results as PDF">
                    📥 Export PDF
                  </button>
                </div>

                <div className="search-section">
                  <input
                    type="text"
                    className="search-input"
                    placeholder="🔍 Search results..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      className="clear-search"
                      onClick={() => setSearchQuery('')}
                      title="Clear search"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="results-content" ref={resultsRef}>
                  {filteredResults.length === 0 ? (
                    <p className="no-results">
                      {searchQuery
                        ? 'No components match your search'
                        : 'No components match selected filters'}
                    </p>
                  ) : (
                    <div className="cipp-items">
                      {filteredResults.map((item, idx) => (
                        <div
                          key={idx}
                          className="cipp-item"
                          style={{
                            borderLeftColor: CIPP_COLORS[item.category],
                          }}
                        >
                          <div
                            className="item-category"
                            style={{ backgroundColor: CIPP_COLORS[item.category] }}
                          >
                            {item.category}
                          </div>
                          <p className="item-text">{item.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="results-footer">
                  <p>Total Components: {currentResult.llmResult.length}</p>
                  <p>Filtered: {filteredResults.length}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-main">
            <div className="empty-icon">📄</div>
            <p>Upload a PDF to get started</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .cipp-container {
          display: flex;
          height: 100vh;
          background: #f5f5f5;
          gap: 0;
        }

        /* Sidebar Styles */
        .sidebar {
          width: 300px;
          background: white;
          border-right: 1px solid #e0e0e0;
          padding: 20px;
          overflow-y: auto;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .upload-section {
          margin-bottom: 24px;
        }

        .upload-btn {
          width: 100%;
          padding: 12px;
          background: #1a1a1a;
          color: white;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .upload-btn:hover {
          background: #333;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        /* Documents Section */
        .documents-section h3,
        .cipp-components-section h3,
        .history-section h3 {
          font-size: 14px;
          font-weight: 700;
          margin: 16px 0 12px 0;
          color: #333;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .documents-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 24px;
        }

        .document-item {
          padding: 10px 12px;
          background: #f0f0f0;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: all 0.2s ease;
          border-left: 3px solid transparent;
        }

        .document-item:hover {
          background: #e8e8e8;
        }

        .document-item.active {
          background: #e3f2fd;
          border-left-color: #2196f3;
          font-weight: 600;
        }

        /* CIPP Components Filter */
        .cipp-components-section {
          margin-bottom: 24px;
        }

        .filter-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .filter-item {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          font-size: 14px;
          user-select: none;
        }

        .filter-item input {
          display: none;
        }

        .checkbox-custom {
          width: 18px;
          height: 18px;
          border: 2px solid #ccc;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .filter-item input:checked ~ .checkbox-custom {
          border-color: currentColor;
        }

        .checkmark {
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          color: white;
          width: 100%;
          height: 100%;
        }

        .label-text {
          color: #333;
          font-weight: 500;
        }

        /* Generate Button */
        .generate-btn {
          width: 100%;
          padding: 12px;
          background: #1a1a1a;
          color: white;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
          margin-bottom: 24px;
          transition: all 0.3s ease;
        }

        .generate-btn:hover:not(:disabled) {
          background: #333;
          transform: translateY(-2px);
        }

        .generate-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* History Section */
        .history-section {
          margin-bottom: 20px;
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-height: 200px;
          overflow-y: auto;
        }

        .history-item {
          padding: 10px;
          background: #f9f9f9;
          border-left: 3px solid #9e9e9e;
          border-radius: 4px;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .history-item:hover {
          background: #f0f0f0;
          border-left-color: #666;
        }

        .history-name {
          font-weight: 600;
          color: #333;
          margin: 0 0 4px 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .history-time,
        .history-count {
          color: #666;
          margin: 2px 0;
          font-size: 11px;
        }

        .empty-state {
          color: #999;
          font-size: 12px;
          text-align: center;
          padding: 10px;
        }

        .error-banner {
          background: #ffebee;
          color: #c62828;
          padding: 10px;
          border-radius: 4px;
          font-size: 12px;
          margin-top: 10px;
          border-left: 3px solid #c62828;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: white;
          overflow: hidden;
        }

        .content-wrapper {
          display: flex;
          gap: 20px;
          padding: 20px;
          height: 100%;
          overflow: hidden;
        }

        .pdf-viewer {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: #f5f5f5;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .pdf-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: white;
          border-bottom: 1px solid #e0e0e0;
        }

        .pdf-header h2 {
          margin: 0;
          font-size: 16px;
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .pdf-action {
          padding: 6px 12px;
          background: #f0f0f0;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          transition: all 0.2s ease;
        }

        .pdf-action:hover {
          background: #e0e0e0;
        }

        .pdf-frame {
          flex: 1;
          border: none;
          background: white;
        }

        /* Results Panel */
        .results-panel {
          width: 350px;
          display: flex;
          flex-direction: column;
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .results-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid #e0e0e0;
          background: #f9f9f9;
        }

        .results-header h3 {
          margin: 0;
          font-size: 14px;
        }

        .export-btn {
          padding: 6px 12px;
          background: white;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          transition: all 0.2s ease;
        }

        .export-btn:hover {
          background: #f0f0f0;
          border-color: #999;
        }

        .search-section {
          padding: 10px 12px;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          gap: 8px;
          position: relative;
        }

        .search-input {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 13px;
          transition: all 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: #2196f3;
          box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.1);
        }

        .clear-search {
          padding: 6px 10px;
          background: #f0f0f0;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.2s ease;
          min-width: 32px;
        }

        .clear-search:hover {
          background: #e0e0e0;
          border-color: #999;
        }

        .results-content {
          flex: 1;
          overflow-y: auto;
          padding: 12px;
        }

        .cipp-items {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .cipp-item {
          padding: 10px;
          background: #f9f9f9;
          border-left: 4px solid;
          border-radius: 4px;
          overflow: hidden;
        }

        .item-category {
          font-size: 11px;
          font-weight: 700;
          color: white;
          padding: 4px 8px;
          border-radius: 3px;
          display: inline-block;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .item-text {
          font-size: 12px;
          color: #333;
          margin: 0;
          line-height: 1.4;
          word-break: break-word;
        }

        .no-results {
          color: #999;
          text-align: center;
          padding: 20px;
          font-size: 12px;
        }

        .results-footer {
          padding: 10px 16px;
          border-top: 1px solid #e0e0e0;
          background: #f9f9f9;
          font-size: 12px;
          color: #666;
        }

        .results-footer p {
          margin: 4px 0;
        }

        /* Empty State */
        .empty-main {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #999;
        }

        .empty-icon {
          font-size: 64px;
          margin-bottom: 16px;
          opacity: 0.3;
        }

        /* Scrollbar Styling */
        .sidebar::-webkit-scrollbar,
        .history-list::-webkit-scrollbar,
        .results-content::-webkit-scrollbar {
          width: 6px;
        }

        .sidebar::-webkit-scrollbar-track,
        .history-list::-webkit-scrollbar-track,
        .results-content::-webkit-scrollbar-track {
          background: transparent;
        }

        .sidebar::-webkit-scrollbar-thumb,
        .history-list::-webkit-scrollbar-thumb,
        .results-content::-webkit-scrollbar-thumb {
          background: #d0d0d0;
          border-radius: 3px;
        }

        .sidebar::-webkit-scrollbar-thumb:hover,
        .history-list::-webkit-scrollbar-thumb:hover,
        .results-content::-webkit-scrollbar-thumb:hover {
          background: #999;
        }

        @media (max-width: 1024px) {
          .cipp-container {
            flex-direction: column;
          }

          .sidebar {
            width: 100%;
            max-height: 200px;
            border-right: none;
            border-bottom: 1px solid #e0e0e0;
          }

          .content-wrapper {
            flex-direction: column;
          }

          .pdf-viewer {
            min-height: 300px;
          }

          .results-panel {
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}
