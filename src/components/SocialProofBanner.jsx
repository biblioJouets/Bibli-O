import { Star } from "lucide-react";
import "@/styles/socialProofBanner.css";

function GoldStars() {
    return (
        <div className="bj-proof-stars" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
                <Star
                    key={index}
                    className="bj-proof-star"
                    fill="currentColor"
                    strokeWidth={0}
                />
            ))}
        </div>
    );
}

export default function SocialProofBanner() {
    return (
        <section className="bj-proof" aria-labelledby="social-proof-title">
            <div className="bj-proof-inner">
                <div className="bj-proof-copy">
                    <h2 className="bj-proof-title" id="social-proof-title">
                        Ce qu&apos;en disent <em>les familles</em>
                    </h2>
                    <p className="bj-proof-subtitle">
                        Des retours authentiques de parents qui jouent autrement au quotidien.
                    </p>
                </div>

                <div className="bj-proof-stats">
                    <div className="bj-proof-stat">
                        <GoldStars />
                        <p className="bj-proof-figure">5/5</p>
                        <p className="bj-proof-caption">note moyenne sur Google</p>
                    </div>
                    <div className="bj-proof-stat">
                        <p className="bj-proof-figure">
                            100&nbsp;%
                        </p>
                        <p className="bj-proof-caption">
                            des familles recommandent{" "}
                            <span className="bj-proof-brand">Bibli&apos;o Jouets</span>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
