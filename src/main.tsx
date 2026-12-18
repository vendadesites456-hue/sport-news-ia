import { createRoot } from 'react-dom/client';
import { installLightweightPolyfills } from './utils/browserCompat.ts';
import App from './App.tsx';
import './index.css';

installLightweightPolyfills();

createRoot(document.getElementById('root')!).render(<App />);
