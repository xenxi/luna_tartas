import { isCommercial } from '../../config/site-mode';
import { loadCatalog as loadSource } from './source';
import { showcaseCatalog } from './showcase';
import type { Catalog } from './domain/model';

let siteCatalog: Promise<Catalog> | undefined;

export function loadCatalog(): Promise<Catalog> {
  siteCatalog ??= loadSource().then((catalog) =>
    isCommercial ? catalog : showcaseCatalog(catalog),
  );
  return siteCatalog;
}
