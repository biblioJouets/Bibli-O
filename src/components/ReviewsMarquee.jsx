import { Star } from "lucide-react";
import "@/styles/reviewsMarquee.css";

const REVIEWS = [
    {
        name: "Virginie Lencel",
        text: "J'aime beaucoup le concept de Bibli'o Jouets ! 🧸 Une belle façon de renouveler les jeux des enfants, de leur faire découvrir de nouvelles choses et d'éviter que les jouets s'accumulent à la maison. Une initiative qui mérite d'être connue ! 💚 Hâte de recevoir ma prochaine commande !",
    },
    {
        name: "Estelle CONAN",
        text: "C’est une super initiative on a adoré jouer à un nouveau jeu de société Il y’a beaucoup de choix super site je recommande",
    },
    {
        name: "Priscilla Dupire",
        text: "J’ai fait l’expérience de location de jouets chez Bibli’o jouets et c’était très bien . Il y a du choix , l’abonnement se gère facilement depuis l’espace perso , les jouets sont très propres . Je recommande",
    },
    {
        name: "Flora Le Roux",
        text: "Hyper satisfaite ! Commande simple, jouets comme neufs et concept vraiment malin pour les jeunes parents",
    },
    {
        name: "Queulot",
        text: "Mon épouse est assistante maternelle à domicile. Elle a opté pour le forfait standard. Ce dernier lui semble pour l’instant idéal pour renouveler les jouets. Qu’ils soient « high-tech », comme le baby ordi ou en bois, comme le jeu de construction, ils régalent les enfants. La qualité et surtout la propreté de ces derniers sont irréprochables. Bravo pour la livraison rapide. Chères collègues, je vous recommande le site Bibli’o jouet.",
    },
    {
        name: "lilian ghedir",
        text: "Une super alternative à la surconsommation. Service client très à l’écoute et produits de grande qualité.",
    },
    {
        name: "nathalie plebani",
        text: "J'ai trouvé exactement le concept que je cherchais pour occuper mes petits-enfants. Les jouets sont propres, reçus rapidement et la commande est facile sur le site. Nous sommes déjà en train de choisir ce que nous commanderons le mois prochain. C'est dire si mes petits-enfants sont contents 😜",
    },
    {
        name: "Sandy Clvs",
        text: "Une expérience au top ! Les jouets étaient supers ! propres et de grande qualité. Mes petits-enfants ont adoré et ne voulaient plus les rendre. C’est pratique, rassurant et tellement agréable de ne pas acheter inutilement. Je referai sans aucune hésitation !",
    },
    {
        name: "Christelle Di Costanzo",
        text: "Super idée! lorsqu'on hésite a faire le bon choix pour l'éveil de ses chérubins plus peur du mauvais choix étant donné le caractère évolutif et interchangeables des jouets :) Seul bémol, vos enfants vont vous surpasser 😅",
    },
    {
        name: "Isabelle Lange",
        text: "Qualité, propreté et gentillesse. Bibli’o Jouets est devenu notre réflexe pour l’éveil des petits. Foncez !",
    },
];

function ReviewStars() {
    return (
        <div className="bj-review-stars" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
                <Star
                    key={index}
                    className="bj-review-star"
                    fill="currentColor"
                    strokeWidth={0}
                />
            ))}
        </div>
    );
}

const AVATAR_COLORS = ["blue", "rose", "green", "yellow", "lilac", "peach"];

function initialOf(name) {
    return name.trim().charAt(0).toLocaleUpperCase("fr-FR");
}

function ReviewCard({ review, colorIndex }) {
    const color = AVATAR_COLORS[colorIndex % AVATAR_COLORS.length];

    return (
        <article className="bj-review-card">
            <div className="bj-review-author">
                <span className={`bj-review-avatar bj-avatar-${color}`} aria-hidden="true">
                    {initialOf(review.name)}
                </span>
                <p className="bj-review-name">{review.name}</p>
            </div>
            <ReviewStars />
            <p className="bj-review-text">{review.text}</p>
        </article>
    );
}

function ReviewGroup({ hidden = false }) {
    return (
        <div className="bj-reviews-group" aria-hidden={hidden || undefined}>
            {REVIEWS.map((review, index) => (
                <ReviewCard
                    key={`${hidden ? "copy" : "review"}-${index}`}
                    review={review}
                    colorIndex={index}
                />
            ))}
        </div>
    );
}

export default function ReviewsMarquee() {
    return (
        <section className="bj-reviews-marquee" aria-label="Avis de familles Bibli'o Jouets">
            <div className="bj-reviews-track">
                <ReviewGroup />
                <ReviewGroup hidden />
            </div>
        </section>
    );
}
