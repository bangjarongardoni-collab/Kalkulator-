import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

const cap = (
  window as unknown as {
    Capacitor?: {getPlatform?: () => string; isNativePlatform?: () => boolean};
  }
).Capacitor;
if (cap?.isNativePlatform?.() && cap.getPlatform?.() === 'android') {
  document.documentElement.dataset.nativeInsets = 'true';
}

registerSW({immediate: true});

createRoot(document.getElementById('root')!).render(<App />);
