'use client';

import { useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  FAQ_CATEGORIES,
  itemMatchesQuery,
} from '@/lib/faq/faqContent';
import '@/styles/faqPage.css';

function subscribeHash() {
  return () => {};
}

function readHash() {
  return window.location.hash.replace('#', '');
}

function emptyHash() {
  return '';
}

function InlineParts({ parts }) {
  return parts.map((part, index) => {
    if (part.type === 'link') {
      const external = part.href.startsWith('mailto:') || part.href.startsWith('http');
      if (external) {
        return (
          <a key={index} href={part.href}>
            {part.label}
          </a>
        );
      }
      return (
        <Link key={index} href={part.href}>
          {part.label}
        </Link>
      );
    }
    if (part.type === 'strong') {
      return <strong key={index}>{part.value}</strong>;
    }
    return <span key={index}>{part.value}</span>;
  });
}

function AnswerBlocks({ blocks }) {
  return blocks.map((block, index) => {
    if (block.type === 'ul') {
      return (
        <ul key={index}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <InlineParts parts={item} />
            </li>
          ))}
        </ul>
      );
    }
    if (block.type === 'note') {
      return (
        <p key={index} className="bj-faq-note">
          <InlineParts parts={block.parts} />
        </p>
      );
    }
    return (
      <p key={index}>
        <InlineParts parts={block.parts} />
      </p>
    );
  });
}

export default function FaqPageClient() {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [openIds, setOpenIds] = useState(() => new Set());
  const hashId = useSyncExternalStore(subscribeHash, readHash, emptyHash);
  const validHash = FAQ_CATEGORIES.some((category) =>
    category.items.some((item) => item.id === hashId),
  ) ? hashId : '';
  const [appliedHash, setAppliedHash] = useState('');
  if (validHash && validHash !== appliedHash) {
    setAppliedHash(validHash);
    setCategoryId('all');
    setOpenIds(new Set([validHash]));
  }

  const visibleCategories = useMemo(() => {
    return FAQ_CATEGORIES.map((category) => ({
      ...category,
      items: category.items.filter((item) => {
        if (categoryId !== 'all' && category.id !== categoryId) return false;
        return itemMatchesQuery(item, query, category.label);
      }),
    })).filter((category) => category.items.length > 0);
  }, [categoryId, query]);

  const visibleIds = useMemo(
    () => visibleCategories.flatMap((category) => category.items.map((item) => item.id)),
    [visibleCategories],
  );

  const visibleCount = visibleIds.length;
  const allVisibleOpen = visibleCount > 0 && visibleIds.every((id) => openIds.has(id));

  useEffect(() => {
    if (!appliedHash) return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById(appliedHash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [appliedHash]);

  const toggleItem = (id) => {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setOpenIds((current) => {
      if (allVisibleOpen) {
        const next = new Set(current);
        visibleIds.forEach((id) => next.delete(id));
        return next;
      }
      return new Set([...current, ...visibleIds]);
    });
  };

  const resetFilters = () => {
    setQuery('');
    setCategoryId('all');
  };

  return (
    <div className="bj-faq-page">
      <section className="bj-faq-hero" aria-labelledby="faq-title">
        <div className="bj-faq-blobs" aria-hidden="true">
          <span className="bj-faq-blob bj-faq-blob-blue" />
          <span className="bj-faq-blob bj-faq-blob-pink" />
          <span className="bj-faq-blob bj-faq-blob-yellow" />
        </div>

        <div className="bj-faq-hero-inner">
          <p className="bj-faq-kicker">FAQ</p>
          <h1 id="faq-title">
            Les questions des <span className="bj-faq-title-soft">(grands)</span>{' '}
            <span className="bj-faq-title-mark">curieux</span>
          </h1>
          <p className="bj-faq-lead">
            Location de jeux, de jouets et d&apos;articles de puériculture, de 0 à 10&nbsp;ans et plus.
            Sans engagement, avec un point toutes les 3&nbsp;semaines. On vous dit les choses simplement,
            pour que vous choisissiez en confiance.
          </p>

          <ul className="bj-faq-reassurance">
            <li>Sans engagement</li>
            <li>Point à 3 semaines</li>
            <li>0 à 10 ans et plus</li>
          </ul>

          <div className="bj-faq-search">
            <label htmlFor={searchId} className="bj-faq-search-label">
              Rechercher une question
            </label>
            <div className="bj-faq-search-field">
              <Search size={20} aria-hidden="true" />
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex. caution, 3 semaines, carte cadeau…"
                autoComplete="off"
              />
              {query && (
                <button type="button" className="bj-faq-search-clear" onClick={() => setQuery('')}>
                  <X size={16} aria-hidden="true" />
                  Effacer
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bj-faq-body" aria-labelledby="faq-list-title">
        <h2 id="faq-list-title" className="bj-faq-sr">
          Toutes les questions
        </h2>

        <div className="bj-faq-toolbar">
          <div className="bj-faq-filters" role="toolbar" aria-label="Filtrer par catégorie">
            <button
              type="button"
              className={`bj-faq-chip${categoryId === 'all' ? ' is-active' : ''}`}
              aria-pressed={categoryId === 'all'}
              onClick={() => setCategoryId('all')}
            >
              Tout voir
            </button>
            {FAQ_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`bj-faq-chip${categoryId === category.id ? ' is-active' : ''}`}
                aria-pressed={categoryId === category.id}
                onClick={() => setCategoryId(category.id)}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div className="bj-faq-toolbar-meta">
            <p aria-live="polite">
              {visibleCount === 0
                ? 'Aucune question'
                : visibleCount === 1
                  ? '1 question'
                  : `${visibleCount} questions`}
            </p>
            {visibleCount > 0 && (
              <button type="button" className="bj-faq-text-btn" onClick={toggleAllVisible}>
                {allVisibleOpen ? 'Tout fermer' : 'Tout ouvrir'}
              </button>
            )}
          </div>
        </div>

        {visibleCount === 0 ? (
          <div className="bj-faq-empty">
            <h3>On n&apos;a pas trouvé cette question.</h3>
            <p>
              Essayez un autre mot, comme «&nbsp;livraison&nbsp;», «&nbsp;hygiène&nbsp;» ou «&nbsp;pause&nbsp;».
              Si le sujet n&apos;est pas là, écrivez-nous&nbsp;: on préfère répondre plutôt que de vous laisser chercher.
            </p>
            <div className="bj-faq-empty-actions">
              <button type="button" className="bj-faq-btn bj-faq-btn-blue" onClick={resetFilters}>
                Revoir toutes les questions
              </button>
              <Link href="/contact" className="bj-faq-btn bj-faq-btn-pink">
                Contactez-nous
              </Link>
            </div>
          </div>
        ) : (
          visibleCategories.map((category) => (
            <section key={category.id} className="bj-faq-group" aria-labelledby={`faq-cat-${category.id}`}>
              <h3 id={`faq-cat-${category.id}`} className={`bj-faq-group-title is-${category.id}`}>
                {category.label}
              </h3>
              <div className="bj-faq-list">
                {category.items.map((item) => {
                  const isOpen = openIds.has(item.id);
                  const panelId = `faq-panel-${item.id}`;
                  return (
                    <article key={item.id} id={item.id} className={`bj-faq-item${isOpen ? ' is-open' : ''}`}>
                      <h4>
                        <button
                          type="button"
                          id={`faq-q-${item.id}`}
                          className="bj-faq-question"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleItem(item.id)}
                        >
                          <span>{item.question}</span>
                          <ChevronDown className="bj-faq-chevron" size={22} aria-hidden="true" />
                        </button>
                      </h4>
                      <div
                        className="bj-faq-panel"
                        id={panelId}
                        role="region"
                        aria-labelledby={`faq-q-${item.id}`}
                        inert={!isOpen}
                      >
                        <div className="bj-faq-panel-inner">
                          <div className="bj-faq-answer">
                            <AnswerBlocks blocks={item.blocks} />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </section>

      <section className="bj-faq-contact" aria-labelledby="faq-contact-title">
        <div className="bj-faq-contact-card">
          <p className="bj-faq-kicker">On est là</p>
          <h2 id="faq-contact-title">Vous ne trouvez pas votre réponse&nbsp;?</h2>
          <p>
            Écrivez-nous. Une question sur une commande en cours se règle aussi depuis votre espace
            client&nbsp;: suivi, échanges, étiquettes de retour.
          </p>
          <div className="bj-faq-contact-actions">
            <Link href="/contact" className="bj-faq-btn bj-faq-btn-pink">
              Contactez-nous
            </Link>
            <Link href="/mon-compte" className="bj-faq-btn bj-faq-btn-blue">
              Mon espace client
            </Link>
            <Link href="/bibliotheque" className="bj-faq-btn bj-faq-btn-yellow">
              Voir la bibliothèque
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
