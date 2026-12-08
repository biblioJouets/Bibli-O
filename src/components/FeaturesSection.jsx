import React from 'react';
import 'styles/features.css';

const DELIVERYIMAGE = "/assets/icons/delivery.png";
const CARIMAGE = "/assets/icons/car.png"; 
const WASHIMAGE = "/assets/icons/wash.png";
const CLICKIMAGE = "/assets/icons/click.png";
const EUROIMAGE = "/assets/icons/euro.png";

function ExchangeIcon() {
  return (
    <svg
      className="feature-icon feature-icon-svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 12a8 8 0 0 0-13.7-5.6L4 8"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 4v4h4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 12a8 8 0 0 0 13.7 5.6L20 16"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 20v-4h-4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FeaturesSection() {
  return (
    <section className="features-section">
      <div className="features-container">
        
        <h2 className="bj-main-title">
          Tout est prévu pour vous <span className="bj-main-title-highlight">faciliter la vie</span>
        </h2>
        
        <div className="features-grid">
          
          {/* Carte 1 : Livraison */}
          <div className="organic-card card-vert">
            <div className="organic-blob blob-vert">
              <img src={DELIVERYIMAGE} alt="Livraison" className="feature-icon icon-white" />
            </div>
            <h3 className="feature-card-title">Livraison & retours</h3>
            <p className="feature-card-desc">
              Inclus dans toutes nos formules, pour une expérience 100% sans souci.
            </p>
          </div>
          
          {/* Carte 2 : Garantie casse et usure */}
          <div className="organic-card card-rose">
            <div className="organic-blob blob-rose">
              <img src={CARIMAGE} alt="Garantie casse et usure" className="feature-icon" />
            </div>
            <h3 className="feature-card-title">Garantie casse & usure incluse</h3>
            <p className="feature-card-desc">
              L&apos;usure normale et les petits accidents du quotidien sont inclus dans votre formule. Zéro stress.
            </p>
          </div>
          
          {/* Carte 3 : Hygiène */}
          <div className="organic-card card-blue">
            <div className="organic-blob blob-blue">
              <img src={WASHIMAGE} alt="Hygiène" className="feature-icon icon-white" />
            </div>
            <h3 className="feature-card-title">Nettoyage baby self</h3>
            <p className="feature-card-desc">
              Protocole de nettoyage strict pour garantir sécurité et propreté à chaque échange.
            </p>
          </div>
          
          {/* Carte 4 : Engagement */}
          <div className="organic-card card-jaune">
            <div className="organic-blob blob-jaune">
              <img src={CLICKIMAGE} alt="Sans engagement" className="feature-icon icon-white" />
            </div>
            <h3 className="feature-card-title">Sans engagement</h3>
            <p className="feature-card-desc">
              Gérez votre abonnement librement. Annulable en un seul clic depuis votre espace.
            </p>
          </div>

          {/* Carte 5 : Échange partiel */}
          <div className="organic-card card-vert">
            <div className="organic-blob blob-vert">
              <ExchangeIcon />
            </div>
            <h3 className="feature-card-title">Échange partiel possible</h3>
            <p className="feature-card-desc">
              Changez uniquement les jouets dont votre enfant a fait le tour et gardez les autres.
            </p>
          </div>

          {/* Carte 6 : Aucune caution */}
          <div className="organic-card card-rose">
            <div className="organic-blob blob-rose">
              <img src={EUROIMAGE} alt="Aucune caution demandée" className="feature-icon icon-white" />
            </div>
            <h3 className="feature-card-title">Aucune caution demandée</h3>
            <p className="feature-card-desc">
              Louez l&apos;esprit léger sans dépôt de garantie ni frais cachés.
            </p>
          </div>
          
        </div>
      </div>
    </section>
  );
}