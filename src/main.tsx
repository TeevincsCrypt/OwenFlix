import { createRoot } from 'react-dom/client';
import '@fontsource/unbounded/latin-300.css';
import '@fontsource/unbounded/latin-600.css';
import './style.css';
import App from './ui/App';
createRoot(document.getElementById('root')!).render(<App />);
