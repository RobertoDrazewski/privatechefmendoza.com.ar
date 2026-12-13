import './polyfills.js';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { LangProvider } from '../i18n/index.jsx';
import { CatalogProvider } from '../catalog.jsx';
import HomeApp from './HomeApp.jsx';

createRoot(document.getElementById('root')).render(
  <MemoryRouter>
    <LangProvider>
      <CatalogProvider>
        <HomeApp />
      </CatalogProvider>
    </LangProvider>
  </MemoryRouter>,
);
