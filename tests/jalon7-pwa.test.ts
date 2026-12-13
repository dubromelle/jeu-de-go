import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** JALON 7 : vérifie les fichiers de la PWA (le test lit les fichiers du projet). */
const lire = (chemin: string): string => readFileSync(chemin, 'utf8');

describe('PWA : manifeste', () => {
  it('public/manifest.webmanifest existe et est du JSON valide', () => {
    expect(existsSync('public/manifest.webmanifest')).toBe(true);
    expect(() => JSON.parse(lire('public/manifest.webmanifest'))).not.toThrow();
  });

  it('contient les champs obligatoires', () => {
    const m = JSON.parse(lire('public/manifest.webmanifest'));
    expect(m.name).toBeTruthy();
    expect(m.short_name).toBeTruthy();
    expect(m.start_url).toBe('./');
    expect(m.display).toBe('standalone');
    expect(m.background_color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(m.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('déclare des icônes 192 et 512 qui existent dans public/', () => {
    const m = JSON.parse(lire('public/manifest.webmanifest'));
    const tailles = m.icons.map((i: { sizes: string }) => i.sizes);
    expect(tailles).toContain('192x192');
    expect(tailles).toContain('512x512');
    for (const icone of m.icons as { src: string }[]) {
      expect(existsSync(`public/${icone.src}`)).toBe(true);
    }
  });
});

describe('PWA : page et service worker', () => {
  it('index.html référence le manifeste et la couleur du thème', () => {
    const html = lire('index.html');
    expect(html).toMatch(/<link rel="manifest" href="manifest\.webmanifest"/);
    expect(html).toMatch(/<meta name="theme-color"/);
  });

  it('public/sw.js écoute install et fetch', () => {
    expect(existsSync('public/sw.js')).toBe(true);
    const sw = lire('public/sw.js');
    expect(sw).toMatch(/addEventListener\(\s*'install'/);
    expect(sw).toMatch(/addEventListener\(\s*'fetch'/);
  });

  it('main.ts enregistre le service worker seulement en production', () => {
    const main = lire('src/ui/main.ts');
    expect(main).toMatch(/serviceWorker\.register\(\s*'sw\.js'/);
    expect(main).toMatch(/import\.meta\.env\.PROD/);
  });
});
