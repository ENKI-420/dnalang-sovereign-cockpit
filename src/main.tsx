import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/index.css'

// Hide loading screen once React is ready
document.addEventListener('DOMContentLoaded', () => {
  const loading = document.getElementById('loading')
  if (loading) {
    setTimeout(() => loading.classList.add('hidden'), 500)
  }
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
