import React, { useState, useEffect, Suspense, lazy } from 'react';
import eventBus from 'shared/eventBus';
import './App.css';

// Imports lazy des 3 MFEs
const ProductGrid = lazy(() => import('mfeProduct/ProductGrid'));
const Cart = lazy(() => import('mfeCart/Cart'));
const Recommendations = lazy(() => import('mfeReco/Recommendations'));

function LoadingFallback({ name }) {
  return <div className="loading-fallback">Chargement {name}...</div>;
}

function ErrorBoundary({ children, name }) {
  const [hasError, setHasError] = React.useState(false);

  // Reset error state when children change
  React.useEffect(() => {
    setHasError(false);
  }, [children]);

  if (hasError) {
    return <div className="loading-fallback">{name} indisponible</div>;
  }

  return (
    <ErrorBoundaryClass onError={() => setHasError(true)}>
      {children}
    </ErrorBoundaryClass>
  );
}

class ErrorBoundaryClass extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[Shell] MFE Error:', error, errorInfo);
    if (this.props.onError) {
      this.props.onError();
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function App() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Ecouter les mises a jour du panier pour le badge
    const unsubscribe = eventBus.on('cart:updated', (data) => {
      setCartCount(data.count);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="shell">
      <header className="shell-header">
        <h1 className="logo">RetroShop</h1>
        <div className="cart-badge">Panier ({cartCount})</div>
      </header>
      <main className="shell-main">
        <section className="product-area">
          <Suspense fallback={<LoadingFallback name="Products" />}>
            <ErrorBoundaryClass onError={() => { }}>
              <ProductGrid />
            </ErrorBoundaryClass>
          </Suspense>
        </section>
        <aside className="cart-area">
          <Suspense fallback={<LoadingFallback name="Cart" />}>
            <ErrorBoundaryClass onError={() => { }}>
              <Cart />
            </ErrorBoundaryClass>
          </Suspense>
        </aside>
      </main>
      <section className="reco-area">
        <Suspense fallback={<LoadingFallback name="Recommendations" />}>
          <ErrorBoundaryClass onError={() => { }}>
            <Recommendations />
          </ErrorBoundaryClass>
        </Suspense>
      </section>
    </div>
  );
}

export default App;
