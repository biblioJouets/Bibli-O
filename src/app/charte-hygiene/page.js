import CommitmentCard from '@/components/CommitmentCard';
import Newsletter from '@/components/Newsletter';
import ButtonBlue from '@/components/ButtonBlue';
import ButtonRed from '@/components/ButtonRed';
import ButtonYellow from '@/components/ButtonYellow';
import Image from 'next/image';

import '@/styles/homepage.css';
import '@/styles/abonnements.css';
import '@/styles/aPropos.css';
import '@/styles/charteHygiene.css';

const APPROBATION_IMAGE = '/assets/icons/approbation.png';
const WASH_IMAGE = '/assets/icons/wash.png';
const LEAF_IMAGE = '/assets/icons/leaf.png';
const ZEN_IMAGE = '/assets/icons/zen.png';

const CIRCUIT_STEPS = [
  {
    title: 'Réception & contrôle',
    text: 'Dès son retour, chaque article est identifié puis inspecté pièce par pièce : solidité, complétude, usure. Rien ne passe à l’étape suivante sans ce premier regard.',
  },
  {
    title: 'Tri & remise en état',
    text: 'S’il peut être remis en état en toute sécurité, il reste dans le circuit. Si une pièce manque ou si l’usure compromet le jeu, il est retiré définitivement.',
  },
  {
    title: 'Nettoyage vapeur & Baby Safe',
    text: 'Désinfection à la vapeur haute pression, complétée par des produits écologiques certifiés Petite Enfance (Baby Safe). Efficace, et doux pour les tout-petits.',
  },
  {
    title: 'Séchage & contrôle final',
    text: 'Séchage complet, puis un dernier contrôle qualité. L’article ne repart que s’il est propre, sec, complet et conforme.',
  },
  {
    title: 'Conditionnement soigné',
    text: 'Emballage propre, prêt à voyager. Le jouet arrive chez la famille ou la structure suivante dans le même état que nous l’avons validé.',
  },
];

export const metadata = {
  title: "Notre charte d'hygiène",
  description:
    "Charte d'hygiène Bibli'O Jouets : jouets et articles de puériculture de 0 à 10 ans, certifiés CE / EN71, nettoyés à la vapeur haute pression et avec des produits Baby Safe. Location sans engagement, renouvellement toutes les 3 semaines.",
  alternates: { canonical: '/charte-hygiene' },
};

export default function CharteHygienePage() {
  return (
    <div className="about-page hygiene-page">

      <section className="about-hero hero-section">
        <div className="hero-bg-shapes" aria-hidden="true">
          <div className="shape shape-blue"></div>
          <div className="shape shape-blue2"></div>
          <div className="shape shape-pink"></div>
        </div>

        <div className="hero-content container">
          <span className="hero-tag">Notre charte d&apos;hygiène</span>
          <h1>Chaque jouet repart propre, contrôlé, prêt à jouer.</h1>
          <p className="subtitle">
            Jouets et articles de puériculture de 0 à 10 ans, en location sans
            engagement. Toutes les 3 semaines, une nouvelle sélection : nettoyée
            à la vapeur, désinfectée avec des produits Baby Safe, et contrôlée
            avant de partir vers vous.
          </p>
          <ButtonBlue text="Découvrir nos jouets" href="/bibliotheque" />
          <div className="hero-benefits-list hygiene-hero-points">
            <span>✓ Normes CE / EN71</span>
            <span>✓ Vapeur haute pression</span>
            <span>✓ Sans engagement</span>
          </div>
        </div>

        <div className="wave-container" aria-hidden="true">
          <svg viewBox="0 0 1200 60" preserveAspectRatio="none">
            <path d="M0,0 C300,60 900,60 1200,0 L1200,60 L0,60 Z" fill="#FFF7EB" />
          </svg>
        </div>
      </section>

      <section className="histoire-section" aria-labelledby="hygiene-promesse-title">
        <div className="histoire-grid">
          <div className="histoire-text">
            <h2 id="hygiene-promesse-title" className="bj-main-title">
              Un soin <span className="bj-main-title-highlight">identique</span>, à chaque retour
            </h2>
            <p>
              Entre deux locations, rien ne repart au hasard. Du hochet au jeu
              de 10 ans, en passant par les articles de puériculture, chaque
              pièce suit le même circuit : réception, contrôle, nettoyage,
              séchage, puis un dernier regard avant le conditionnement.
            </p>
            <p>
              Vous louez sans engagement, et vous renouvelez votre sélection
              toutes les 3 semaines. Les jeux suivent le rythme de votre enfant,
              sans s&apos;empiler dans le salon.
            </p>
            <p>
              Ce protocole est le même pour les familles et pour les
              professionnelles et professionnels de la petite enfance. Même
              exigence, mêmes étapes, la même transparence.
            </p>
          </div>
          <div className="histoire-image-wrapper">
            <Image
              src="/assets/protocole_nettoyage.svg"
              alt="Illustration du protocole de nettoyage et de contrôle des jouets Bibli'O Jouets"
              width={480}
              height={480}
            />
          </div>
        </div>
      </section>

      <section className="bj-commitments-section" aria-labelledby="hygiene-garanties-title">
        <h2 className="bj-main-title" id="hygiene-garanties-title">
          Sécurité, hygiène, <span className="bj-main-title-highlight">conformité</span>
        </h2>
        <p className="hygiene-lead">
          Trois engagements vérifiés à chaque étape, avant qu&apos;un article ne
          reparte en location.
        </p>

        <div className="bj-commitments-grid">
          <CommitmentCard
            icon={APPROBATION_IMAGE}
            title="Sécurité & conformité"
            iconWrapperClass="bj-bg-blue"
            description="Matériel certifié CE et conforme à la norme EN71. Il est contrôlé à la réception, après remise en état, et une dernière fois avant chaque départ."
          />
          <CommitmentCard
            icon={WASH_IMAGE}
            title="Hygiène & désinfection"
            iconWrapperClass="bj-bg-green"
            description="Nettoyage rigoureux à la vapeur haute pression, avec des produits écologiques certifiés Petite Enfance (Baby Safe). Pas de compromis sur ce qui touche la peau des enfants."
          />
          <CommitmentCard
            icon={LEAF_IMAGE}
            title="Des produits doux"
            iconWrapperClass="bj-bg-yellow"
            description="Nous choisissons des soins adaptés à la petite enfance : efficaces contre les salissures, respectueux des matières, et pensés pour les bouches et les mains des 0-10 ans."
          />
        </div>
      </section>

      <section className="hygiene-circuit" aria-labelledby="hygiene-circuit-title">
        <h2 className="bj-main-title" id="hygiene-circuit-title">
          Le circuit <span className="bj-main-title-highlight">entre deux locations</span>
        </h2>
        <p className="hygiene-lead">
          Cinq étapes, toujours dans le même ordre. Un article qui ne passe pas
          un contrôle sort du circuit : il n&apos;est pas renvoyé « en l&apos;état ».
        </p>

        <ol className="hygiene-steps">
          {CIRCUIT_STEPS.map((step, index) => (
            <li key={step.title} className="hygiene-step">
              <span className="hygiene-step-num" aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="hygiene-serenity" aria-labelledby="hygiene-serenite-title">
        <h2 className="bj-main-title" id="hygiene-serenite-title">
          La sérénité, pour les familles <span className="bj-main-title-highlight">et les pros</span>
        </h2>
        <p className="hygiene-lead">
          À la maison, en crèche ou chez une assistante maternelle : vous savez
          ce que vous recevez, et vous n&apos;avez rien à stocker entre deux rotations.
        </p>

        <div className="hygiene-serenity-grid">
          <CommitmentCard
            icon={ZEN_IMAGE}
            title="Zéro encombrement"
            iconWrapperClass="bj-bg-rose"
            description="La sélection se renouvelle toutes les 3 semaines, sans engagement. Les jeux tournent, la place reste libre, à la maison comme en structure."
          />
          <CommitmentCard
            icon={WASH_IMAGE}
            title="Hygiène irréprochable"
            iconWrapperClass="bj-bg-green"
            description="Vapeur haute pression, produits Baby Safe, séchage et contrôle final. Chaque article repart seulement lorsqu’il a passé tout le circuit."
          />
          <CommitmentCard
            icon={APPROBATION_IMAGE}
            title="Transparence totale"
            iconWrapperClass="bj-bg-blue"
            description="Les étapes sont publiques, les retraits aussi. Si un jouet n’est plus assez sûr, il quitte le catalogue. Vous louez en connaissance de cause."
          />
        </div>
      </section>

      <section className="footer-cta-section" aria-label="Rejoindre Bibli'O Jouets">
        <div className="container">
          <h2>Envie de jouer l&apos;esprit léger&nbsp;?</h2>
          <p>
            Louez, jouez, échangez. Des jouets de 0 à 10 ans, contrôlés et
            désinfectés, renouvelés toutes les 3 semaines, sans engagement.
          </p>
          <div className="about-cta-buttons">
            <ButtonRed text="Voir nos abonnements" href="/abonnements" />
            <ButtonYellow text="Découvrir le catalogue" href="/bibliotheque" />
          </div>
        </div>
      </section>

      <Newsletter />
    </div>
  );
}
