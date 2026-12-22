# Site de SauveClone – mise en ligne sur GitHub Pages

Le site est fait de pages HTML simples : aucun outil à installer, rien à compiler.

## Vos informations

Elles sont déjà remplies : éditeur Hugo B. (particulier, Bordeaux), contact drayoxe@gmail.com, mise à jour du
22 décembre 2026. Pour les changer : `mentions-legales.html`, `confidentialite.html` et `aide.html`.

## Mettre en ligne (une seule fois)

1. Sur GitHub, créez un nouveau dépôt **public** nommé exactement `drayoxe.github.io`
   (votre nom d'utilisateur en minuscules, suivi de `.github.io`).
2. Dans ce dépôt : **Add file › Upload files**, glissez **tout le contenu de ce dossier**
   (les fichiers, le dossier `fonts` et `.nojekyll`), puis **Commit changes**.
3. **Settings › Pages** : dans « Build and deployment », Source **Deploy from a branch**,
   branche **main**, dossier **/ (root)**, puis **Save**.
4. Une à deux minutes plus tard, le site est en ligne sur **https://drayoxe.github.io**.

## Le bouton « Télécharger »

Il pointe sur
`https://github.com/Drayoxe/SauveClone-versions/releases/latest/download/SauveClone.exe` :
c'est toujours la dernière version publiée avec `publier.bat`. Rien à modifier sur le site à chaque nouvelle
version.

## Modifier une page plus tard

Ouvrez le fichier `.html` sur GitHub, cliquez sur le crayon (Edit), changez le texte, puis **Commit changes**.
Le site se met à jour tout seul en une minute environ.

## Nom de domaine à vous (facultatif)

Achetez un domaine (par exemple `sauveclone.fr`), puis dans **Settings › Pages › Custom domain**, entrez-le et
suivez les indications de GitHub pour régler le DNS chez le vendeur du domaine. Cochez ensuite
**Enforce HTTPS**. Pensez à mettre l'adresse à jour dans les mentions légales si besoin.

## Ce que contient ce dossier

| Fichier | Page |
|---|---|
| `index.html` | Accueil |
| `fonctionnalites.html` | Toutes les fonctionnalités |
| `telecharger.html` | Téléchargement, étapes, configuration |
| `aide.html` | Questions fréquentes, contact |
| `mentions-legales.html` | Mentions légales |
| `confidentialite.html` | Confidentialité |
| `404.html` | Page affichée pour une adresse qui n'existe pas |
| `logo-64.png`, `logo-256.png` | Logo de SauveClone (menu, accueil, téléchargement) |
| `favicon.ico`, `logo-32.png`, `apple-touch-icon.png` | Icône de l'onglet et de l'écran d'accueil du téléphone |
| `demo/` | Démonstration de l'accueil : vraies captures de SauveClone (`.webp`), `demo.js`, `demo.css` |
| `fonts/` | Police Inter (licence libre SIL OFL, fichier `Inter-OFL.txt`) |
| `.nojekyll` | Indique à GitHub de publier les fichiers tels quels |

Le site n'utilise ni cookies, ni mesure d'audience, ni police ou script venant d'autres sites.
Sur Mac, iPhone et iPad, il s'affiche avec la police d'Apple (San Francisco) ; ailleurs avec Inter, la police de
l'application SauveClone, très proche.
