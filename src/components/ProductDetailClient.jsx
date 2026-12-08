// ProductDetailClient.jsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from "@/context/CartContext";
import { ShoppingCart, FileText, Ruler, Weight, Puzzle, Package, XCircle, Check, Star, Shapes } from 'lucide-react';
import '@/styles/productDetail.css';

function HowItWorksModal({ onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute('disabled'));

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, []);

  return createPortal(
    <div
      className="hiw-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="hiw-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hiw-title"
      >
        <div className="hiw-header">
          <h2 id="hiw-title" className="hiw-title">
            Comment ça marche chez Bibli&apos;o Jouets&nbsp;?
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="hiw-close"
            onClick={onClose}
            aria-label="Fermer"
          >
            ×
          </button>
        </div>
        <ol className="hiw-steps">
          <li className="hiw-step">
            <span className="hiw-step-index" aria-hidden="true">1</span>
            <p>Vous choisissez les jeux que vous souhaitez.</p>
          </li>
          <li className="hiw-step">
            <span className="hiw-step-index" aria-hidden="true">2</span>
            <p>Vous recevez votre commande à domicile ou en point relais.</p>
          </li>
          <li className="hiw-step">
            <span className="hiw-step-index" aria-hidden="true">3</span>
            <div>
              <p>
                Au bout de 3 semaines, vous recevez un e-mail (ou vous gérez directement depuis votre espace client) pour choisir&nbsp;:
              </p>
              <ul className="hiw-choices">
                <li>d&apos;échanger partiellement ou toute la commande,</li>
                <li>de prolonger toute la commande,</li>
                <li>d&apos;annuler (puisque c&apos;est sans engagement),</li>
                <li>ou bien d&apos;acheter.</li>
              </ul>
            </div>
          </li>
        </ol>
      </div>
    </div>,
    document.body
  );
}

export default function ProductDetailClient({ product }) {
  const images = product.images && product.images.length > 0 
    ? product.images 
    : ['/assets/toys/jouet1.jpg'];
    
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const { addToCart } = useCart();

  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    if(!isOutOfStock) { 
      addToCart(product.id, 1);
    }
  };

  return (
    <div className="product-page-container">
      <div className="breadcrumb">
        <Link href="/">Accueil</Link> &gt; <Link href="/bibliotheque">Bibliothèque</Link> &gt; <span>{product.name}</span>
      </div>

      <div className="product-main">
        {/* --- COLONNE GAUCHE --- */}
        <div className="left-column">
          <div className="gallery-container">
            <div className="main-image-wrapper" style={{ opacity: isOutOfStock ? 0.6 : 1 }}>
              {isOutOfStock && (
                  <div className="out-of-stock-overlay" style={{
                      position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                      zIndex: 10, background: 'rgba(0,0,0,0.7)', color: 'white', padding: '1rem 2rem', 
                      borderRadius: '10px', fontWeight: 'bold', fontSize: '1.5rem', textAlign: 'center', whiteSpace: 'nowrap'
                  }}>
                      MOMENTANÉMENT LOUÉ
                  </div>
              )}
              <Image src={selectedImage} alt={product.name} fill className="main-image" priority unoptimized />
            </div>
            
            {images.length > 1 && (
              <div className="thumbnails">
                {images.map((img, index) => (
                  <button key={index} className={`thumb-btn ${selectedImage === img ? 'active' : ''}`} onClick={() => setSelectedImage(img)}>
                    <Image src={img} alt={`Vue ${index + 1}`} width={80} height={80} className="thumb-img" unoptimized />
                  </button>
                ))}
              </div>
            )}
          </div>

          {product.highlights && product.highlights.length > 0 && (
            <div className="product-highlights-section desktop-only" style={{ marginTop: '2rem' }}>
              <h3 style={{fontSize: '1.2rem', fontWeight: 'bold', color: '#88D4AB', marginBottom: '1rem'}}>
                Les + du produit
              </h3>
              <ul style={{listStyle: 'none', padding: 0}}>
                {product.highlights.map((point, index) => (
                  <li key={index} style={{display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px', color: '#555', lineHeight: '1.5'}}>
                    <Check size={20} color="#88D4AB" style={{flexShrink: 0, marginTop: '2px'}} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* --- COLONNE DROITE --- */}
        <div className="product-info">
          <div className="brand-badge">{product.brand || 'Bibli\'O'}</div>
          
          {/* NOUVEAU : Notation sous la marque */}
          <div className="product-rating-detail">
            <div style={{display: 'flex'}}>
                {[...Array(5)].map((_, i) => (
                <Star 
                    key={i} 
                    size={20} 
                    fill={i < Math.round(product.rating || 0) ? "#ffe264" : "none"} 
                    color={i < Math.round(product.rating || 0) ? "#ffe264" : "#ddd"} 
                />
                ))}
            </div>
            <span className="review-count">({product.reviews?.length || 0} avis)</span>
          </div>

          <h1 className="product-title">{product.name}</h1>
          <p className="product-ref">Réf: {product.reference}</p>

          {/* AJOUT : Badges Âge et Catégorie */}
          <div style={{ 
            display: 'flex', 
            gap: '10px', 
            marginTop: '12px', 
            marginBottom: '15px', 
            flexWrap: 'wrap' 
          }}>
            <span style={{ 
              backgroundColor: '#DFF1F9', /* Bleu pastel */
              color: '#2E1D21', 
              padding: '6px 14px', 
              borderRadius: '25px', 
              fontSize: '0.9rem', 
              fontWeight: 'bold' 
            }}>
              👶 {product.ageRange || 'Tout âge'}
            </span>
            
            {product.category && (
              <span style={{ 
                backgroundColor: '#FFF7D4', /* Jaune pastel */
                color: '#2E1D21', 
                padding: '6px 14px', 
                borderRadius: '25px', 
                fontSize: '0.9rem', 
                fontWeight: 'bold' 
              }}>
                🧩 {product.category}
              </span>
            )}
          </div>


          {product.description && (
  <div 
    className="product-description" 
    style={{ marginTop: '1rem', marginBottom: '1.5rem', color: '#2E1D21', lineHeight: '1.6', whiteSpace: 'pre-line' }}
  >
    {product.description}
  </div>
)}
{product.highlights && product.highlights.length > 0 && (
  <div className="product-highlights-section mobile-only" style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
    <h3 style={{fontSize: '1.2rem', fontWeight: 'bold', color: '#88D4AB', marginBottom: '1rem'}}>
      Les + du produit
    </h3>
    <ul style={{listStyle: 'none', padding: 0}}>
      {product.highlights.map((point, index) => (
        <li key={index} style={{display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px', color: '#555', lineHeight: '1.5'}}>
          <Check size={20} color="#88D4AB" style={{flexShrink: 0, marginTop: '2px'}} />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  </div>
)}
          <div className="price-block">
            {isOutOfStock ? (
                <span style={{ color: '#999', fontSize: '1.1rem', fontWeight: 'normal' }}>
                   Ce jouet est actuellement chez une autre famille 🏠
                </span>
            ) : (
                <>
                  0€ <span className="price-period">avec votre abonnement au lieu de </span> {product.price}€
                  <button
                    type="button"
                    className="how-it-works-link"
                    onClick={() => setHowItWorksOpen(true)}
                    aria-haspopup="dialog"
                    aria-expanded={howItWorksOpen}
                  >
                    Comment ça marche ?
                  </button>
                </>
            )}
          </div>

          {/* AJOUT : Badge de prix d'adoption Bibli'O */}
          {product.biblioPrice && (
            <div className="biblio-adoption-badge" style={{
              background: '#FFD9DC',
              marginBottom: '20px', 
              color: '#2E1D21', 
              padding: '10px 16px', 
              borderRadius: '20px', 
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: '600',
              fontSize: '0.95rem',
              marginTop: '12px',
              border: '1px solid #FF8C94',
              boxShadow: '0 2px 4px rgba(46, 29, 33, 0.05)'
            }}>
              <span>
                Coup de cœur ? Adoptez-le pour seulement <strong style={{ color: '#FF8C94', fontSize: '1.1rem' }}>{product.biblioPrice}€</strong> <span style={{ fontWeight: 'normal', fontStyle: 'italic' }}>(au lieu de {product.price}€ sur le marché)</span>
              </span>
            </div>
          )}

<div className="actions" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {isOutOfStock ? (
                <button disabled className="add-to-cart-btn" style={{ backgroundColor: '#ccc', cursor: 'not-allowed', transform: 'none' }}>
                    <XCircle size={20} /> Indisponible
                </button>
            ) : (
                <>
                  {/* Bouton Primaire : LOCATION */}
                  <button 
                    className="add-to-cart-btn" 
                    onClick={() => addToCart(product.id, 1, "RENTAL")}
                    style={{ backgroundColor: '#6EC1E4', color: '#ffffff' }}
                  >
                      <ShoppingCart size={20} /> Louer ce jouet (0€ avec abo)
                  </button>

                  {/* Bouton Secondaire : ACHAT (Uniquement si le Prix Bibli'o existe) */}
                  {product.biblioPrice && (
                    <button 
                      className="add-to-cart-btn" 
                      onClick={() => addToCart(product.id, 1, "PURCHASE")}
                      style={{ backgroundColor: '#FF8C94', color: '#ffffff' }}
                    >
                        <Package size={20} /> Acheter définitivement ({product.biblioPrice}€)
                    </button>
                  )}
                </>
            )}

            {product.manualUrl && (
              <a href={product.manualUrl} target="_blank" rel="noopener noreferrer" className="manual-btn">
                <FileText size={20} /> Notice PDF
              </a>
            )}
          </div>

          <div className="specs-grid">
            <div className="spec-item"><Ruler className="spec-icon" size={24} /><div><span className="spec-label">Dimensions</span><span className="spec-value">{product.length || 0} x {product.width || 0} x {product.height || 0} cm</span></div></div>
            <div className="spec-item"><Weight className="spec-icon" size={24} /><div><span className="spec-label">Poids</span><span className="spec-value">{product.weight ? `${product.weight} kg` : 'N/A'}</span></div></div>
            <div className="spec-item"><Puzzle className="spec-icon" size={24} /><div><span className="spec-label">Pièces</span><span className="spec-value">{product.pieceCount || '?'} pièces</span></div></div>
            <div className="spec-item"><Package className="spec-icon" size={24} /><div><span className="spec-label">État</span><span className="spec-value">{product.condition === 'NEW' ? 'Neuf' : product.condition === 'GOOD' ? 'Très bon état' : product.condition === 'FAIR' ? 'Bon état' : product.condition}</span></div></div>
          
          {product.material && (
              <div className="spec-item">
                <Shapes className="spec-icon" size={24} />
                <div>
                  <span className="spec-label">Matière</span>
                  <span className="spec-value">{product.material}</span>
                </div>
              </div>
            )}
          </div>
          
        </div>
      </div>

      {/* --- NOUVEAU : SECTION DES AVIS EN BAS DE PAGE --- */}
      {product.reviews && product.reviews.length > 0 && (
        <section className="product-reviews-section">
          <h2>Ce que nos parents testeurs en pensent</h2>
          <div className="reviews-grid">
            {product.reviews.map((review, idx) => (
              <div key={idx} className="toy-review-card">
                <div className="toy-review-header">
                  <span className="toy-review-author">{review.authorName || 'Abonné(e)'}</span>
                  <div className="toy-review-stars">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} size={16} 
                        fill={i < review.rating ? "#ffe264" : "none"} 
                        color={i < review.rating ? "#ffe264" : "#ddd"} 
                      />
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p className="toy-review-comment">&quot;{review.comment}&quot;</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {howItWorksOpen && (
        <HowItWorksModal onClose={() => setHowItWorksOpen(false)} />
      )}

    </div>
  );
}