
# RetroShop 🎮 - Micro-Frontends Architecture

RetroShop est une **plateforme e-commerce décentralisée** construite avec une architecture **Micro-Frontends (MFE)** utilisant Webpack Module Federation. Elle démontre comment des applications indépendantes peuvent cohabiter et communiquer au sein d'une même interface utilisateur.

## 🏗️ Architecture

### Vue d'ensemble

L'architecture est basée sur un modèle **Shell + MFEs** :

```
┌─────────────────────────────────────────────────────────┐
│                   SHELL (Port 3000)                      │
│                   Orchestrateur Principal                │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────┐  ┌───────────────┐  ┌───────────┐ │
│  │  ProductGrid     │  │     Cart      │  │   Reco    │ │
│  │ (mfe-product)    │  │  (mfe-cart)   │  │(mfe-reco) │ │
│  │   Port 3001      │  │   Port 3002   │  │Port 3003  │ │
│  └──────────────────┘  └───────────────┘  └───────────┘ │
│                                                           │
│                    ↕ EventBus ↕                          │
│           (Communication inter-MFEs)                     │
└─────────────────────────────────────────────────────────┘
```

### Technologie

- **React 18.2.0** : Framework UI moderne
- **Webpack 5** : Module Federation pour la fédération des modules
- **Babel** : Transpilation ES6+ et JSX
- **Module Sharing** : React et React-DOM partagés en singleton
- **EventBus** : Pub/Sub interne pour la communication

---

## 📁 Structure du Projet

```
retroshop/
├── shell/                          # 🏠 Application conteneur (Shell)
│   ├── src/
│   │   ├── App.jsx                # Composant principal avec RemoteMFE
│   │   ├── App.css                # Styles principaux
│   │   ├── bootstrap.jsx          # Point d'entrée React
│   │   └── index.js               # Dynamique import de bootstrap
│   ├── public/
│   │   └── index.html             # HTML principal
│   ├── webpack.config.js          # Config Webpack (remotes, MFE)
│   └── package.json
│
├── mfe-product/                    # 📦 MFE - Catalogue Produits
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProductGrid.jsx    # Grille de produits
│   │   │   └── ProductGrid.css    # Styles produits
│   │   ├── bootstrap.jsx
│   │   └── index.js
│   ├── webpack.config.js          # Config Webpack (expose ProductGrid)
│   └── package.json
│
├── mfe-cart/                       # 🛒 MFE - Panier
│   ├── src/
│   │   ├── components/
│   │   │   ├── Cart.jsx           # Logique et rendu du panier
│   │   │   └── Cart.css           # Styles panier
│   │   ├── bootstrap.jsx
│   │   └── index.js
│   ├── webpack.config.js          # Config Webpack (expose Cart)
│   └── package.json
│
├── mfe-reco/                       # ⭐ MFE - Recommandations
│   ├── src/
│   │   ├── components/
│   │   │   ├── Recommendations.jsx # Recommandations intelligentes
│   │   │   └── Recommendations.css # Styles recommandations
│   │   ├── bootstrap.jsx
│   │   └── index.js
│   ├── webpack.config.js          # Config Webpack (expose Recommendations)
│   └── package.json
│
└── shared/                         # 🔗 Code Partagé
    ├── eventBus.js                # Pub/Sub pour communication inter-MFE
    └── products.js                # Catalogue de produits commun
```

---

## 🚀 Installation et Démarrage

### Prérequis

- **Node.js** v18+ (testé avec v22.19.0)
- **npm** ou **yarn**
- **Git** pour le versionning

### Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/MathisBls/retroshop.git
cd retroshop

# 2. Installer les dépendances (pour CHAQUE package)
cd shell && npm install
cd ../mfe-product && npm install
cd ../mfe-cart && npm install
cd ../mfe-reco && npm install
```

### Lancer l'application

**Option 1 : Dans des terminaux séparés (recommandé)**

```bash
# Terminal 1 - Shell Orchestrateur
cd shell
npm start

# Terminal 2 - MFE Produits
cd mfe-product
npm start

# Terminal 3 - MFE Panier
cd mfe-cart
npm start

# Terminal 4 - MFE Recommandations
cd mfe-reco
npm start
```

Puis accédez à : **http://localhost:3000**

**Option 2 : Construction de production**

```bash
# Construire tous les packages
cd shell && npm run build
cd ../mfe-product && npm run build
cd ../mfe-cart && npm run build
cd ../mfe-reco && npm run build

# Servir avec un serveur HTTP
# (Nécessite un serveur web pour servir les fichiers dist/)
```

---

## 🔌 Ports Utilisés

| Application    | Port | URL                      |
|---|---|---|
| Shell          | 3000 | http://localhost:3000    |
| MFE Product    | 3001 | http://localhost:3001    |
| MFE Cart       | 3002 | http://localhost:3002    |
| MFE Reco       | 3003 | http://localhost:3003    |

---

## 📦 Scripts npm Disponibles

Pour chaque package (`shell`, `mfe-product`, `mfe-cart`, `mfe-reco`) :

```bash
npm start      # Lance le dev server avec hot reload
npm run build  # Construit pour la production
```

---

## 🎯 Features

### 1. **Catalogue de Produits**
- Affichage en grille des produits RetroShop
- Catégories : manettes, jeux, consoles, accessoires
- Bouton "Ajouter au panier" pour chaque produit

### 2. **Panier Fonctionnel**
- Ajout/suppression d'articles
- Calcul automatique du total
- Badge de compteur sur l'en-tête
- Vidage du panier

### 3. **Recommandations Intelligentes**
- Analyse des produits en panier
- Suggestion de produits similaires (même catégorie)
- Filtre automatique des articles déjà ajoutés
- Maximum 3 recommandations affichées

### 4. **Communication inter-MFE**
- **EventBus**: Système Pub/Sub pour la communication
- Événements : `cart:add`, `cart:updated`
- Découplage total entre les MFEs

---

## 🛡️ Résilience et Gestion d'Erreurs

### RemoteMFE - Gestion des Pannes

Au lieu d'utiliser `React.lazy()` + `Suspense` (fragile), le Shell utilise un composant custom **RemoteMFE** :

```jsx
<RemoteMFE
  name="Products"
  importFn={() => import('mfeProduct/ProductGrid')}
/>
```

**Avantages :**
- ✅ Import dynamique avec `.catch()` intégré
- ✅ Si un MFE tombe → affiche "indisponible" dans sa zone seulement
- ✅ Pas de crash du Shell entier
- ✅ Pas d'overlay Webpack bloquant (`client.overlay: false`)
- ✅ UX transparente pour l'utilisateur

### Comportement en Cas de Panne

| Événement | Résultat |
|---|---|
| MFE Product down | Zone produits affiche "Products indisponible" |
| MFE Cart down | Panier affiche "Cart indisponible" |
| MFE Reco down | Recommandations masquées |
| **N'importe quel MFE down** | **Rest de l'app 100% fonctionnel** ✅ |

---

## 📊 Catalogue Produits

RetroShop propose une sélection de produits rétro gaming :

```javascript
[
  { id: 1, name: 'Manette SNES', price: 29€, category: 'manettes' },
  { id: 2, name: 'Cartouche Zelda', price: 45€, category: 'jeux' },
  { id: 3, name: 'Game Boy Color', price: 89€, category: 'consoles' },
  { id: 4, name: 'Cable AV Retro', price: 12€, category: 'accessoires' },
  { id: 5, name: 'Manette N64', price: 35€, category: 'manettes' },
  { id: 6, name: 'Cartouche Mario', price: 39€, category: 'jeux' },
  { id: 7, name: 'NES Classic', price: 120€, category: 'consoles' },
  { id: 8, name: 'Memory Card PS1', price: 15€, category: 'accessoires' },
  { id: 9, name: 'Manette Mega Drive', price: 25€, category: 'manettes' }
]
```

---

## 🔄 Flux de Communication

### Scénario : Ajouter un Produit au Panier

```
1. Utilisateur clique "Ajouter au panier" (ProductGrid)
   ↓
2. ProductGrid émet : eventBus.emit('cart:add', { id, name, price, ... })
   ↓
3. Cart reçoit l'événement via eventBus.on('cart:add', ...)
   ↓
4. Cart ajoute l'article à son état local
   ↓
5. Cart émet : eventBus.emit('cart:updated', { items, count, total })
   ↓
6. Shell (App) reçoit et met à jour le badge compteur
   ↓
7. Recommendations met à jour les suggestions (analyse le panier)
```

### Structure EventBus

```javascript
// S'abonner
const unsubscribe = eventBus.on('event:name', (data) => {
  console.log('Données reçues:', data);
});

// Émettre
eventBus.emit('event:name', { key: 'value' });

// Se désabonner
unsubscribe();
```

---

## 🛠️ Configuration Webpack Module Federation

### Shell (Orchestrateur)

```javascript
// webpack.config.js - Shell
new ModuleFederationPlugin({
  name: 'shell',
  remotes: {
    mfeProduct: 'mfeProduct@http://localhost:3001/remoteEntry.js',
    mfeCart: 'mfeCart@http://localhost:3002/remoteEntry.js',
    mfeReco: 'mfeReco@http://localhost:3003/remoteEntry.js',
  },
  shared: {
    react: { singleton: true, requiredVersion: '^18.2.0' },
    'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
  },
})
```

### MFE (ex: mfe-product)

```javascript
// webpack.config.js - MFE Product
new ModuleFederationPlugin({
  name: 'mfeProduct',
  filename: 'remoteEntry.js',
  exposes: {
    './ProductGrid': './src/components/ProductGrid',
  },
  shared: {
    react: { singleton: true, requiredVersion: '^18.2.0', eager: false },
    'react-dom': { singleton: true, requiredVersion: '^18.2.0', eager: false },
  },
})
```

---

## 🔐 Partage React Singleton

React et React-DOM sont partagés en mode **singleton** :

- ✅ Une seule instance de React en mémoire
- ✅ Réduit la taille du bundle
- ✅ Évite les conflits de versions
- ✅ Compatible avec React.lazy() et Suspense

---

## 🚨 Débogage

### Vérifier les MFEs chargées

```javascript
// Dans la console du navigateur
window.__REMOTE_SCOPE__
Object {
  mfeProduct: {...},
  mfeCart: {...},
  mfeReco: {...}
}
```

### Logs Disponibles

```javascript
// Logs automatiques du Shell
console.log('[MFE] ProductGrid indisponible : ...') // Si erreur réseau
console.error('[Shell] MFE Error: ...') // Erreur globale
```

### Live Reload

- **Hot Module Replacement (HMR)** activé sur tous les ports
- Changement de fichier = rechargement instantané 🔥
- Pas besoin de redémarrer les serveurs

---

## 📈 Performance

### Optimisations Intégrées

1. **Code Splitting** : Chaque MFE est un bundle séparé
2. **Lazy Loading** : MFEs chargés à la demande
3. **Singleton React** : Pas de duplication
4. **CSS Scoped** : Styles isolés par MFE
5. **Contenthash** : Cache-busting automatique en production

---

## 🧪 Tests et Build

### Build Production

```bash
npm run build
# Génère : dist/ avec fichiers minifiés et optimisés
```

### Vérification

```bash
# Après modification, relancer le dev server
npm start
```

---

## 📚 Ressources

- [Webpack Module Federation](https://webpack.js.org/concepts/module-federation/)
- [React Documentation](https://react.dev)
- [Micro Frontends Pattern](https://micro-frontends.org/)

---

## 👨‍💻 Développement

### Ajouter une Nouvelle Fonctionnalité

1. Modifier le MFE concerné
2. Tester localement sur son port
3. Le Shell charge les changements automatiquement (HMR)
4. Commit et pusher

### Créer un Nouveau MFE

1. Dupliquer la structure `mfe-product`
2. Modifier `webpack.config.js` : nouveau `name` et `exposes`
3. Ajouter entry dans `shell/webpack.config.js` (remotes)
4. Importer dans `shell/src/App.jsx`

---

## 📝 Notes Techniques

- **Pas de Backend** : Les données produits sont statiques (`shared/products.js`)
- **Communication Seulement Client** : EventBus côté navigateur
- **Pas de Base de Données** : Prototype démo
- **CORS Activé** : Headers `Access-Control-Allow-Origin: *` sur tous les ports

---

## 🎓 Concepts Appliqués

✅ **Micro-Frontends** : Trois applications indépendantes coexistent  
✅ **Module Federation** : Partage de modules entre applications  
✅ **Event-Driven Architecture** : Communication via EventBus Pub/Sub  
✅ **Resiliency** : Gestion gracieuse des pannes MFE  
✅ **Code Splitting** : Optimisation des bundles  
✅ **Hot Module Replacement** : DX optimisée  

---

## 🤝 Contribution

Pour contribuer :

1. Fork le dépôt
2. Créer une branche `feature/mon-feature`
3. Committer les changements
4. Pusher et créer une Pull Request

---

## 📄 Licence

Projet éducatif - Libre d'utilisation

---

## 💬 Support

En cas de problème :

1. Vérifier tous les serveurs sont lancés (`npm start` sur chaque port)
2. Consulter la console du navigateur (F12)
3. Vérifier les logs du terminal (npm start)
4. Vérifier la connectivité réseau (CORS, localhost)

