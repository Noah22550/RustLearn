# Manuel Rust — Apprentissage interactif officiel (Édition 2024)

Application web éditoriale en **React + TypeScript + Vite + Tailwind CSS**, conçue comme un livre technique interactif (inspiré de `mdBook`) et fondée exclusivement sur la documentation officielle de Rust :

- *The Rust Programming Language* (`doc.rust-lang.org/book`)
- *Rust by Example* (`doc.rust-lang.org/rust-by-example`)
- *Rustlings* (`github.com/rust-lang/rustlings`)
- Documentation de la bibliothèque standard (`doc.rust-lang.org/std`)

## Démarrage

```powershell
npm install
npm run dev
```

Puis ouvrez l'adresse affichée par Vite (`http://localhost:5173`).

## Proxy local optionnel (`cargo run` / `cargo test`)

Si votre réseau bloque les appels sortants vers `https://play.rust-lang.org/execute`, démarrez le serveur proxy Node.js pur dans un second terminal :

```powershell
npm run proxy
```

Il exécute `cargo run` (ou `cargo test`) en local en Édition 2024 dès que `cargo` est installé sur votre machine.
