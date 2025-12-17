import './App.css'
import { CIPPAnalyzer } from './components/CIPPAnalyzer'

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src="Octocat.png" className="App-logo" alt="logo" />
        <h1>
          GitHub Codespaces <span className="heart">♥️</span> React
        </h1>
        <p className="small">
          CIPP Document Analysis Tool
        </p>
      </header>
      <main>
        <CIPPAnalyzer />
      </main>
    </div>
  )
}

export default App
