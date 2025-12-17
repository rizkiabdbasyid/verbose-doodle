import { useState } from 'react'
import { generateFn } from '@/server/cipp-analysis'

export function CIPPAnalyzer() {
  const [docUrl, setDocUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleAnalyze = async () => {
    if (!docUrl.trim()) {
      setError('Please enter a document URL')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await generateFn({
        docUrl,
      })

      if (response.success) {
        setResult(response)
      } else {
        setError(response.error || 'Analysis failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="cipp-analyzer">
      <h2>CIPP Document Analyzer</h2>

      <div className="input-group">
        <input
          type="text"
          value={docUrl}
          onChange={(e) => setDocUrl(e.target.value)}
          placeholder="Enter PDF document URL"
          disabled={loading}
        />
        <button onClick={handleAnalyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze Document'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {result && (
        <div className="results">
          <h3>Analysis Results</h3>
          <div className="llm-result">
            <h4>LLM Classification ({result.llmResult?.length || 0} items)</h4>
            <ul>
              {result.llmResult?.map((item: any, idx: number) => (
                <li key={idx}>
                  <strong>{item.category}</strong>: {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="annotation-result">
            <h4>Annotations</h4>
            <p>Components processed: {result.annotateResult?.count || 0}</p>
            {result.annotateResult?.success && (
              <p className="success">✓ Annotations saved successfully</p>
            )}
          </div>

          <p className="timestamp">Analyzed at: {result.timestamp}</p>
        </div>
      )}

      <style jsx>{`
        .cipp-analyzer {
          max-width: 800px;
          margin: 20px auto;
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 8px;
        }

        .input-group {
          display: flex;
          gap: 10px;
          margin: 20px 0;
        }

        input {
          flex: 1;
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 4px;
          font-size: 14px;
        }

        button {
          padding: 10px 20px;
          background-color: #007bff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }

        button:hover:not(:disabled) {
          background-color: #0056b3;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .error-message {
          color: #dc3545;
          background-color: #f8d7da;
          padding: 10px;
          border-radius: 4px;
          margin: 10px 0;
        }

        .results {
          margin-top: 20px;
          padding: 15px;
          background-color: #f9f9f9;
          border-radius: 4px;
        }

        .llm-result ul {
          list-style: none;
          padding: 0;
          max-height: 300px;
          overflow-y: auto;
        }

        .llm-result li {
          padding: 10px;
          margin: 5px 0;
          background-color: white;
          border-left: 4px solid #007bff;
          border-radius: 2px;
        }

        .success {
          color: #28a745;
          font-weight: bold;
        }

        .timestamp {
          font-size: 12px;
          color: #666;
          margin-top: 10px;
        }
      `}</style>
    </div>
  )
}
