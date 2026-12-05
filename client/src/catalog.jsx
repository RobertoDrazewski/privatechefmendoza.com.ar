import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_CATALOG } from '@shared/catalog.js';
import { api } from './lib/api.js';

const Ctx = createContext(DEFAULT_CATALOG);

/** Menús e ingredientes vigentes (los edita el panel de administración). Arranca con los de fábrica. */
export function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState(DEFAULT_CATALOG);
  useEffect(() => { api.catalog().then(setCatalog).catch(() => {}); }, []);
  return <Ctx.Provider value={catalog}>{children}</Ctx.Provider>;
}

export const useCatalog = () => useContext(Ctx);
