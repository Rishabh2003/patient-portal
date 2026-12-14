import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.jsx'

// Find the empty root element in index.html and mount the React app there.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* StrictMode helps catch some unsafe patterns while developing. */}
    <BrowserRouter>
      {/* BrowserRouter lets pages move between URLs without reloading the whole app. */}
      <App />
    </BrowserRouter>
  </StrictMode>,
)
