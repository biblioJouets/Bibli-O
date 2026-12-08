'use client';

import '@/styles/abonnements.css';
import Image from 'next/image'
import React, { useState } from 'react';

const COMPARE_COLUMNS = [
  { id: 'new', label: 'Achat neuf' },
  { id: 'biblio', label: "Bibli'o Jouets", featured: true },
  { id: 'second', label: 'Occasion classique' },
];

const COMPARE_ROWS = [
  {
    label: "Évolutif selon l'âge (0 à 10 ans)",
    values: { new: false, biblio: true, second: false },
  },
  {
    label: 'Échange ou arrêt sans engagement',
    values: { new: false, biblio: true, second: false },
  },
  {
    label: 'Désinfection vapeur & Baby Safe',
    values: { new: false, biblio: true, second: false },
  },
  {
    label: 'Aucune caution demandée',
    values: { new: true, biblio: true, second: true },
  },
  {
    label: 'Garantie casse & usure incluse',
    values: { new: false, biblio: true, second: false },
  },
  {
    label: 'Zéro encombrement à la maison',
    values: { new: false, biblio: true, second: false },
  },
  {
    label: 'Impact écologique & seconde vie',
    values: { new: false, biblio: true, second: true },
  },
];

function ComparePill({ yes }) {
  return (
    <span
      className={`compare-pill ${yes ? 'compare-pill-yes' : 'compare-pill-no'}`}
      role="img"
      aria-label={yes ? 'Oui' : 'Non'}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {yes ? (
          <path
            d="M5.5 12.5l4.2 4.2L18.5 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M7.5 7.5l9 9M16.5 7.5l-9 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
        )}
      </svg>
    </span>
  );
}

export default function FunctioningPage() {
  return (
    <div className="subscription-page">
      {/* --- SECTION HERO --- */}
      <section className="hero-section">
        <div className="hero-bg-shapes">
          <div className="shape shape-blue"></div>
        <div className="shape shape-blue2"></div>

          <div className="shape shape-pink"></div>
        </div>
        <div className="container hero-content">
          <div className="hero-text">
            <h1><span className='shape-white'> Des jouets illimités,</span><br/> zéro encombrement. <br />Le bonheur livré chez vous.</h1>
            <p className="subtitle">Rejoignez la ludothèque nouvelle génération. Économique, écologique et magique pour vos enfants.</p>
            <a href="/abonnements" className="btn btn-primary" >Je découvre les formules ↗</a>
            <div className="hero-benefits-list">
              <span>✓ Sans engagement</span>
              <span>✓ Jouets désinfectés</span>
              <span>✓ Livraison incluse</span>
            </div>
          </div>
          <div className="hero-image">
         <Image
    src="/assets/baby_abonnement.webp"
    alt="Enfant joyeux découvrant ses jouets Bibli'O"
    width={1000}  
    height={800}
    priority
/>
          </div>
        </div>
        <div className="wave-container">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 1440 320"
          preserveAspectRatio="none" 
        >
          <path 
            fill="#FFF7EB" 
            fillOpacity="1" 
            d="M0,224L60,208C120,192,240,160,360,133.3C480,107,600,85,720,101.3C840,117,960,171,1080,181.3C1200,192,1320,160,1380,144L1440,128L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
          ></path>
        </svg>
      </div>
      </section>

      {/* --- SECTION COMMENT ÇA MARCHE --- */}
      <section className="how-it-works-section">
        <div className="container">
          <h2>C&apos;est un jeu d&apos;enfant !</h2>
          <div className="steps-container">
            {/* Ligne pointillée décorative (visible sur desktop) */}
            <div className="steps-connector desktop-only"></div>

            <div className="step-item">
              <div className="step-number-shape shape-blue">1. Je choisis mes jouets</div>
              <h3>Je crée ma box</h3>
              <p>Parcourez le catalogue en ligne et choisissez les jouets et articles de puériculture, de 0 à 10 ans, qui feront briller les yeux. Remplissez votre box : au panier, la formule correspondante s&apos;applique automatiquement.</p>
            </div>
            <div className="step-item">
              <div className="step-number-shape shape-green">2. On reçoit et on joue !</div>
              <h3>Livraison rapide</h3>
              <p>Votre box arrive à domicile ou en point relais. Place au jeu et à la découverte, en toute liberté et sans engagement.</p>
            </div>
            <div className="step-item">
              <div className="step-number-shape shape-pink">3. Je fais évoluer</div>
              <h3>Échangez, gardez ou arrêtez !</h3>
              <p>Au bout de 3 semaines, on vous propose la suite : échanger toute la commande ou seulement une partie, garder et adopter vos coups de cœur, ou arrêter quand vous le souhaitez.</p>
            </div>
          </div>
        </div>
      </section>

      {/* --- COMPARATIF --- */}
      <section className="compare-section" aria-labelledby="compare-title">
        <div className="container">
          <h2 id="compare-title">Pourquoi choisir Bibli&apos;o Jouets ?</h2>
          <p className="compare-lead">
            Des jouets et articles de puériculture choisis pour grandir, à petit prix et sans encombrement.
          </p>

          <div className="compare-card">
            <div
              className="compare-table"
              role="table"
              aria-label="Comparaison entre Bibli'o Jouets, l'achat neuf et l'occasion classique"
            >
              <div className="compare-head" role="row">
                <div className="compare-cell compare-corner" role="columnheader">
                  Critère
                </div>
                {COMPARE_COLUMNS.map((column) => (
                  <div
                    key={column.id}
                    role="columnheader"
                    className={`compare-cell ${column.featured ? 'compare-col-brand compare-brand-head' : 'compare-col-label'}`}
                  >
                    {column.featured ? (
                      <>
                        <span className="compare-badge">Recommandé</span>
                        <span className="compare-logo-frame">
                          <Image
                            src="/assets/logoBiblioJouets.png"
                            alt=""
                            width={1024}
                            height={1024}
                            className="compare-logo"
                          />
                        </span>
                        <span className="compare-brand-name">{column.label}</span>
                      </>
                    ) : (
                      column.label
                    )}
                  </div>
                ))}
              </div>

              {COMPARE_ROWS.map((row) => (
                <div className="compare-row" role="row" key={row.label}>
                  <div className="compare-cell compare-feature" role="rowheader">
                    {row.label}
                  </div>
                  {COMPARE_COLUMNS.map((column) => (
                    <div
                      key={column.id}
                      role="cell"
                      className={`compare-cell ${column.featured ? 'compare-col-brand' : ''}`}
                    >
                      <ComparePill yes={row.values[column.id]} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

           {/* --- SECTION FOOTER CTA --- */}
      <section className="footer-cta-section">
        <div className="container">
          <h2>Prêts à transformer leur salle de jeu (et votre quotidien) ?</h2>
          <a href="/abonnements" className="btn btn-pink btn-large">Je commence l&apos;aventure maintenant</a>
        </div>
      </section>
    </div>
  );
}