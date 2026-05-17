import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App';
import { DataProvider } from './context/DataContext';
import './index.css';

if (Capacitor.isNativePlatform()) {
  document.documentElement.classList.add('capacitor-native');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataProvider>
      <App />
    </DataProvider>
  </StrictMode>,
);
