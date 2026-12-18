import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/rakkas/arabic-400.css'
import '@fontsource/rakkas/latin-400.css'
import '@fontsource-variable/alexandria'
import './styles/main.css'
import { StoreProvider } from './lib/store.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<BrowserRouter><StoreProvider><App /></StoreProvider></BrowserRouter>)
