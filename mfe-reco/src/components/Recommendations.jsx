import React, { useState, useEffect } from 'react';
import eventBus from 'shared/eventBus';
import PRODUCTS from 'shared/products';
import './Recommendations.css';

function Recommendations() {
  const [recos, setRecos] = useState(PRODUCTS.slice(0, 3));

  useEffect(() => {
    // Adapter les recommandations en fonction du contenu du panier
    const unsubscribe = eventBus.on('cart:updated', (data) => {
      const cartItems = data.items || [];
      const cartIds = cartItems.map(item => item.id);
      const cartCategories = [...new Set(cartItems.map(item => item.category))];

      // Filtrer les produits qui ne sont pas deja dans le panier
      const available = PRODUCTS.filter(p => !cartIds.includes(p.id));

      if (available.length === 0) {
        setRecos([]);
        return;
      }

      // Prioriser les produits de categories similaires
      let recommended = [];

      if (cartCategories.length > 0) {
        // D'abord les produits de memes categories
        const sameCategory = available.filter(p => cartCategories.includes(p.category));
        const otherCategory = available.filter(p => !cartCategories.includes(p.category));
        recommended = [...sameCategory, ...otherCategory];
      } else {
        recommended = available;
      }

      setRecos(recommended.slice(0, 3));
    });

    return () => unsubscribe();
  }, []);

  const handleAddReco = (product) => {
    // Ajouter ce produit au panier (meme evenement que ProductGrid)
    eventBus.emit('cart:add', {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });
  };

  return (
    <div className="recommendations">
      <h2>Les joueurs achetent aussi</h2>
      <div className="reco-list">
        {recos.map(p => (
          <div key={p.id} className="reco-card" onClick={() => handleAddReco(p)}>
            <div className="reco-image" data-category={p.category}>{p.category}</div>
            <span className="reco-name">{p.name}</span>
            <span className="reco-price">{p.price} EUR</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Recommendations;
