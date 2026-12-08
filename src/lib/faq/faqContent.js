const text = (value) => ({ type: 'text', value });
const link = (href, label) => ({ type: 'link', href, label });
const strong = (value) => ({ type: 'strong', value });
const para = (...parts) => ({ type: 'p', parts });
const list = (...items) => ({
  type: 'ul',
  items: items.map((item) => (typeof item === 'string' ? [text(item)] : item)),
});
const note = (...parts) => ({ type: 'note', parts });

export const FAQ_CATEGORIES = [
  {
    id: 'fonctionnement',
    label: 'Fonctionnement & 3 semaines',
    items: [
      {
        id: 'comment-fonctionne',
        question: 'Comment fonctionne la location / l\u2019abonnement chez Bibli\u2019o Jouets\u00a0?',
        keywords: 'abonnement box fonctionnement renouvellement',
        blocks: [
          para(
            text('Vous louez des jeux, des jouets et des articles de puériculture, de 0 à 10\u00a0ans et plus. '),
            strong('Sans engagement de durée.'),
            text(' Vous composez votre sélection, nous la préparons avec soin (contrôle, nettoyage, désinfection), puis elle part vers vous, à domicile ou en point relais.'),
          ),
          para(
            text('Au bout de 3\u00a0semaines, vous recevez un e-mail. Depuis cet e-mail, ou directement depuis votre '),
            link('/mon-compte', 'espace client'),
            text(', vous choisissez la suite\u00a0:'),
          ),
          list(
            'échanger tout ou partie de la commande',
            'prolonger',
            'annuler',
            'ou acheter les articles qui ont trouvé leur place à la maison',
          ),
          note(
            text('Si vous ne faites aucune action sur votre compte, la location se prolonge automatiquement. Le jeu continue, sans prise de tête.'),
          ),
          para(
            text('Pour composer votre première sélection, la '),
            link('/bibliotheque', 'bibliothèque'),
            text(' est ouverte. Le parcours est aussi résumé sur '),
            link('/fonctionnement', 'Comment ça marche'),
            text('.'),
          ),
        ],
      },
      {
        id: 'choisir-soi-meme',
        question: 'Puis-je choisir moi-même les jeux et articles de ma box\u00a0?',
        keywords: 'selection libre catalogue age eveil envies',
        blocks: [
          para(
            strong('Oui, entièrement.'),
            text(' La sélection est libre\u00a0: vous choisissez selon l\u2019âge, l\u2019éveil et les envies de l\u2019enfant. Rien n\u2019est imposé dans la box.'),
          ),
          para(
            text('Éveil, jeux en bois, jeux de société, construction, articles de puériculture\u2026 vous glissez dans le '),
            link('/panier', 'panier'),
            text(' ce qui vous fait envie, après l\u2019avoir trouvé dans la '),
            link('/bibliotheque', 'bibliothèque'),
            text('. C\u2019est vous qui composez, nous qui préparons.'),
          ),
        ],
      },
      {
        id: 'au-bout-de-3-semaines',
        question: 'Que se passe-t-il au bout de 3\u00a0semaines\u00a0?',
        keywords: 'renouvellement echange prolonger annuler acheter email point',
        blocks: [
          para(
            text('Vous recevez un e-mail, et vous pouvez aussi tout gérer depuis votre '),
            link('/mon-compte', 'espace client'),
            text('. Quatre chemins s\u2019offrent à vous\u00a0:'),
          ),
          list(
            'échanger une partie ou toute la commande',
            'prolonger toute la commande',
            'annuler, sans engagement',
            'acheter les articles que vous souhaitez garder',
          ),
          note(
            text('Si aucune action n\u2019est faite sur le compte, la location est prolongée automatiquement. C\u2019est voulu\u00a0: moins de décisions à prendre, le jeu continue tranquillement jusqu\u2019à ce que vous choisissiez autre chose.'),
          ),
        ],
      },
      {
        id: 'resilier-ou-pause',
        question: 'Comment résilier ou mettre en pause\u00a0?',
        keywords: 'resiliation arret engagement pause vacances echeance',
        blocks: [
          para(
            text('Il n\u2019y a '),
            strong('pas d\u2019engagement de durée'),
            text('. Vous pouvez arrêter quand vous le souhaitez. La gestion se fait simplement depuis votre '),
            link('/mon-compte', 'espace client'),
            text(', selon les modalités prévues avant la prochaine échéance. Pensez à enregistrer votre choix avant cette échéance, pour qu\u2019il soit bien pris en compte.'),
          ),
          para(
            text('Vous pouvez aussi mettre la location en pause, par exemple le temps des vacances. Les jouets restent chez vous, et aucun prélèvement n\u2019est émis pendant la pause. Vous reprenez quand vous êtes prêt.'),
          ),
          para(
            text('Le jour du retour, l\u2019étiquette est déjà glissée dans le colis, ou disponible sur votre compte. Une question sur votre situation\u00a0? '),
            link('/contact', 'Écrivez-nous'),
            text(', on regarde ça avec vous.'),
          ),
        ],
      },
      {
        id: 'pourquoi-la-location',
        question: 'Pourquoi choisir la location plutôt que l\u2019achat de jouets\u00a0?',
        keywords: 'ecologie economie encombrement surconsommation evolutif',
        blocks: [
          para(
            text('Parce que les enfants grandissent plus vite que les placards. La location accompagne cette évolution, de 0 à 10\u00a0ans et plus, sans accumuler ce qui ne sert plus.'),
          ),
          list(
            'Éviter l\u2019encombrement\u00a0: les jeux circulent, la maison respire.',
            'Suivre le rythme de l\u2019enfant, au lieu de racheter à chaque nouvelle étape.',
            'Limiter la surconsommation\u00a0: un même jouet fait jouer plusieurs enfants.',
            'Tester de nouveaux jeux, sans regret si l\u2019étincelle ne prend pas.',
          ),
          para(
            text('Vous gardez le plaisir de la nouveauté, sans la pile de cartons ni le dimanche soir passé à revendre.'),
          ),
        ],
      },
    ],
  },
  {
    id: 'tarifs',
    label: 'Tarifs, Économies & Paiement',
    items: [
      {
        id: 'compris-dans-le-prix',
        question: 'Qu\u2019est-ce qui est compris dans le prix\u00a0?',
        keywords: 'tarif frais port expedition assurance desinfection inclus',
        blocks: [
          para(text('Le prix de la location comprend trois choses, pour que vous n\u2019ayez rien à ajouter au moment de jouer\u00a0:')),
          list(
            'les frais d\u2019expédition, à l\u2019aller comme au retour',
            'le jeu, avec l\u2019assurance casse et pertes',
            'toute la désinfection',
          ),
          para(
            text('Le transport, le nettoyage et la couverture casse et pertes ne sont pas des options à part. Le détail de l\u2019hygiène est dans notre '),
            link('/charte-hygiene', 'charte d\u2019hygiène'),
            text('.'),
          ),
        ],
      },
      {
        id: 'economies',
        question: 'En quoi Bibli\u2019o Jouets me permet-il de faire des économies\u00a0?',
        keywords: '400 euros 56 mois revente photos budget',
        blocks: [
          para(
            text('La location évite d\u2019acheter des jeux qui ne serviront que quelques semaines, puis dormiront dans un coffre.'),
          ),
          para(
            text('Un exemple concret\u00a0: environ '),
            strong('7\u00a0jouets'),
            text(', pour une valeur totale d\u2019environ '),
            strong('400\u00a0€'),
            text('. Sur 2\u00a0mois de location à '),
            strong('56\u00a0€ par mois'),
            text(', l\u2019économie est réelle\u00a0: vous profitez des jeux sans les acheter, et sans les stocker.'),
          ),
          para(
            text('Vous évitez aussi le reste\u00a0: jeter ce qui n\u2019est pas écologique, donner à perte, ou perdre du temps à prendre des photos, rédiger des descriptions et négocier les prix en revente.'),
          ),
        ],
      },
      {
        id: 'paiement',
        question: 'Comment s\u2019effectue le paiement\u00a0?',
        keywords: 'stripe prelevement securise cb carte bancaire',
        blocks: [
          para(
            text('Le paiement est sécurisé via '),
            strong('Stripe'),
            text('. Aucune caution n\u2019est demandée. La formule est sans engagement\u00a0: vous pouvez arrêter à tout moment, depuis votre '),
            link('/mon-compte', 'espace client'),
            text('.'),
          ),
          note(
            text('S\u2019il n\u2019y a pas d\u2019action sur votre compte au moment du point, la prolongation se fait automatiquement. Moins de prise de tête\u00a0: la location continue jusqu\u2019à ce que vous décidiez autrement.'),
          ),
        ],
      },
      {
        id: 'caution',
        question: 'Y a-t-il une caution\u00a0?',
        keywords: 'depot garantie carte bancaire stripe debit non retour',
        blocks: [
          para(
            strong('Non.'),
            text(' Aucune caution n\u2019est demandée.'),
          ),
          para(
            text('Votre carte bancaire est enregistrée de manière sécurisée sur Stripe. Elle sert au prélèvement en cas de prolongation automatique de l\u2019abonnement, ou au débit du prix du jeu '),
            strong('uniquement s\u2019il ne nous est pas retourné'),
            text('.'),
          ),
          para(
            text('Dans les autres cas, vous jouez, vous échangez, vous prolongez ou vous arrêtez, sans somme bloquée au départ.'),
          ),
        ],
      },
    ],
  },
  {
    id: 'hygiene',
    label: 'Hygiène & Sécurité',
    items: [
      {
        id: 'proprete-securite',
        question: 'Les jouets et articles de puériculture sont-ils vraiment propres et sûrs pour mes enfants\u00a0?',
        keywords: 'vapeur desinfection baby safe produits ecologiques ce en71 propre',
        blocks: [
          para(
            strong('Oui.'),
            text(' L\u2019hygiène est un engagement, pas un détail en bas de page.'),
          ),
          para(
            text('Chaque article suit un protocole strict\u00a0: nettoyage et désinfection à la '),
            strong('vapeur haute pression'),
            text(', avec des '),
            strong('produits écologiques certifiés Petite Enfance'),
            text('. Les jouets et articles de puériculture sont conformes aux normes '),
            strong('CE / EN71'),
            text('.'),
          ),
          para(
            text('Le parcours complet, de la réception au prochain départ, est décrit dans notre '),
            link('/charte-hygiene', 'charte d\u2019hygiène'),
            text('.'),
          ),
        ],
      },
      {
        id: 'provenance',
        question: 'D\u2019où proviennent les jouets\u00a0? Sont-ils sûrs pour mes enfants\u00a0?',
        keywords: 'origine normes ce en71 controle verification selection',
        blocks: [
          para(
            text('Ils viennent d\u2019une sélection rigoureuse. Le matériel est conforme aux normes '),
            strong('CE / EN71'),
            text(', et il est '),
            strong('vérifié entre chaque location'),
            text('\u00a0: solidité, pièces présentes, état de jeu.'),
          ),
          para(
            text('Rien ne repart vers une famille ou une structure s\u2019il n\u2019a pas passé ce contrôle. La sécurité des enfants passe avant la rotation du stock.'),
          ),
        ],
      },
      {
        id: 'emballage-origine',
        question: 'Pourquoi certains jouets n\u2019ont-ils pas leur emballage d\u2019origine\u00a0?',
        keywords: 'boite carton pochon emballage',
        blocks: [
          para(
            text('Les emballages d\u2019origine ne sont pas forcément fournis. Les articles sont rangés directement dans de '),
            strong('petits pochons dédiés'),
            text(', qui contiennent le jeu.'),
          ),
          para(
            text('Tout reste regroupé, le colis est plus léger à renvoyer, et on évite d\u2019accumuler des cartons qui ne servent plus à jouer. Les pièces du jeu, elles, sont bien dans le pochon.'),
          ),
        ],
      },
      {
        id: 'types-de-jeux',
        question: 'Quel type de jeux et d\u2019articles proposez-vous\u00a0?',
        keywords: 'eveil bois societe construction puericulture catalogue',
        blocks: [
          para(text('La bibliothèque couvre les grandes familles de jeu, de 0 à 10\u00a0ans et plus\u00a0:')),
          list(
            'jouets d\u2019éveil',
            'jeux en bois',
            'jeux de société',
            'jeux de construction',
            'articles de puériculture',
            'et d\u2019autres propositions, selon les âges et les envies',
          ),
          para(
            text('Le plus simple reste de feuilleter la '),
            link('/bibliotheque', 'bibliothèque'),
            text(' et de garder ce qui correspond à votre enfant, aujourd\u2019hui.'),
          ),
        ],
      },
    ],
  },
  {
    id: 'livraison',
    label: 'Livraison & Retours',
    items: [
      {
        id: 'livraison-france',
        question: 'Est-ce que Bibli\u2019o Jouets livre partout en France\u00a0?',
        keywords: 'dom tom corse domicile point relais mondial relay delai panier',
        blocks: [
          para(
            text('Oui\u00a0: livraison '),
            strong('à domicile ou en point relais'),
            text(', dans toute la France et en Corse, '),
            strong('hors DOM-TOM'),
            text('.'),
          ),
          para(
            text('L\u2019estimation de livraison est affichée dans le '),
            link('/panier', 'panier'),
            text(', avant que vous validiez. Vous savez donc à quoi vous attendre au moment de composer la box.'),
          ),
        ],
      },
      {
        id: 'retours-echanges',
        question: 'Comment gérer les retours et les échanges de jouets\u00a0?',
        keywords: 'etiquette point relais suivi colis echange',
        blocks: [
          para(text('Le retour est prévu pour rester simple, du premier colis jusqu\u2019au suivant.')),
          list(
            'Vous préparez les articles à retourner ou à échanger.',
            'Vous les déposez en point relais.',
            'Vous suivez l\u2019envoi, sans parcours compliqué.',
          ),
          para(
            text('L\u2019étiquette de retour est glissée dans le colis, ou disponible sur votre '),
            link('/mon-compte', 'compte client'),
            text('. Au moment du point des 3\u00a0semaines, vous indiquez depuis cet espace ce que vous échangez, ce que vous prolongez, ou ce que vous gardez.'),
          ),
        ],
      },
      {
        id: 'retour-anticipe',
        question: 'Est-il possible de rendre les jouets avant la fin de la location\u00a0?',
        keywords: 'retour anticipe etiquette prix inchange',
        blocks: [
          para(
            strong('Oui, tout à fait.'),
            text(' Vous pouvez renvoyer les jouets avant la fin de la location.'),
          ),
          para(
            text('L\u2019étiquette de retour est directement glissée dans le colis, ou disponible sur votre '),
            link('/mon-compte', 'compte client'),
            text('. Un envoi plus tôt '),
            strong('ne change pas le prix prévu'),
            text('\u00a0: vous n\u2019avez pas à recalculer quoi que ce soit.'),
          ),
        ],
      },
    ],
  },
  {
    id: 'casse',
    label: 'Casse, Perte, Carte cadeau & Achat',
    items: [
      {
        id: 'casse-ou-perte',
        question: 'Que se passe-t-il si un jouet est cassé ou s\u2019il manque une pièce / est perdu\u00a0?',
        keywords: 'casse perte piece usure assurance casse transparent',
        blocks: [
          para(
            text('On distingue deux situations, pour que ce soit clair, et sans mauvaise surprise.'),
          ),
          list(
            [
              strong('L\u2019usure normale du jeu.'),
              text(' Coins un peu fatigués, traces d\u2019une belle partie\u00a0: c\u2019est la vie d\u2019un jouet aimé. Rien à signaler, c\u2019est prévu.'),
            ],
            [
              strong('Une casse importante, ou la perte d\u2019un élément essentiel.'),
              text(' Écrivez-nous. L\u2019assurance casse et pertes est comprise dans le prix, et on vous accompagne avec bienveillance, en toute transparence\u00a0: ce qui est couvert, et comment on s\u2019organise ensemble.'),
            ],
          ),
          para(
            text('Si un jeu ne nous est pas retourné du tout, le prix de ce jeu peut être débité sur la carte enregistrée. Nous vous le disons clairement, rien ne se fait dans le flou. Pour nous prévenir\u00a0: '),
            link('/contact', 'le formulaire de contact'),
            text(', ou '),
            link('mailto:contact@bibliojouets.com', 'contact@bibliojouets.com'),
            text('.'),
          ),
        ],
      },
      {
        id: 'acheter-un-jouet',
        question: 'Peut-on acheter définitivement un jouet ou une box qui a beaucoup plu\u00a0?',
        keywords: 'adopter achat garder definitivement',
        blocks: [
          para(
            strong('Oui.'),
            text(' Si un article a vraiment trouvé sa place, vous pouvez l\u2019adopter.'),
          ),
          para(
            text('Au moment du point des 3\u00a0semaines, les options proposées permettent d\u2019acheter le jouet ou la sélection, depuis l\u2019e-mail reçu ou votre '),
            link('/mon-compte', 'espace client'),
            text('. Il reste à la maison. Le reste de la location peut continuer, si vous le souhaitez, ou s\u2019arrêter\u00a0: c\u2019est sans engagement.'),
          ),
        ],
      },
      {
        id: 'carte-cadeau',
        question: 'Comment offrir une carte cadeau, et comment ça se passe\u00a0?',
        keywords: 'bon cadeau cheque cadeau credit montant 10 euros email',
        blocks: [
          para(
            text('Il suffit de cliquer sur '),
            link('/nos-offres/carte-cadeau', 'Carte cadeau'),
            text(', de choisir un montant '),
            strong('à partir de 10\u00a0€'),
            text(', puis le mode d\u2019envoi\u00a0:'),
          ),
          list(
            'l\u2019envoi à domicile, avec 2\u00a0€ de frais de port',
            'ou l\u2019envoi instantané par e-mail',
          ),
          para(
            text('Le bénéficiaire ajoute sa carte cadeau en crédit directement sur son compte. Le montant se déduit automatiquement de sa commande, sans démarche supplémentaire. Il n\u2019a pas de code à retaper à chaque étape\u00a0: le crédit est là, et il s\u2019applique.'),
          ),
        ],
      },
    ],
  },
  {
    id: 'publics',
    label: 'Particuliers & Pros',
    items: [
      {
        id: 'a-qui-sadresse',
        question: 'À qui s\u2019adresse le service Bibli\u2019o Jouets\u00a0?',
        keywords: 'parents grands-parents familles particuliers professionnels structures',
        blocks: [
          para(
            text('Aux parents, aux grands-parents, aux familles. Et aussi aux professionnels de la petite enfance, aux structures et aux entreprises qui accueillent des enfants, selon les formules dédiées.'),
          ),
          para(
            text('Dès qu\u2019un enfant grandit vite, et qu\u2019on veut des jeux propres, variés, sans encombrer la maison ou la salle de jeu, Bibli\u2019o Jouets a sa place. Les particuliers composent leur box dans la '),
            link('/bibliotheque', 'bibliothèque'),
            text('. Les pros peuvent nous écrire via la '),
            link('/contact', 'page contact'),
            text('.'),
          ),
        ],
      },
      {
        id: 'formules-pro',
        question: 'Proposez-vous des formules pour les professionnels (assistantes maternelles, crèches, pros)\u00a0?',
        keywords: 'assistante maternelle creche crèche nounou entreprise commercial charges',
        blocks: [
          para(
            strong('Oui.'),
            text(' Assistantes maternelles, crèches, professionnels de la petite enfance\u00a0: des formules existent.'),
          ),
          para(
            text('Le renouvellement se fait de façon pratique, directement avec le commercial du secteur. L\u2019hygiène est garantie, le gain de place est réel, et les avantages comme les charges professionnelles s\u2019appliquent selon les modalités de votre structure.'),
          ),
          para(
            text('Chaque lieu a son rythme. Le plus simple est de nous écrire depuis la '),
            link('/contact', 'page contact'),
            text('\u00a0: on regarde ensemble la formule qui convient, sans engagement imposé.'),
          ),
        ],
      },
    ],
  },
];

function inlineToPlain(parts = []) {
  return parts.map((part) => part.value || part.label || '').join('');
}

export function answerToPlainText(blocks = []) {
  return blocks
    .map((block) => {
      if (block.type === 'ul') {
        return block.items.map((item) => `• ${inlineToPlain(item)}`).join('\n');
      }
      return inlineToPlain(block.parts);
    })
    .filter(Boolean)
    .join('\n\n');
}

export function getAllFaqItems() {
  return FAQ_CATEGORIES.flatMap((category) =>
    category.items.map((item) => ({
      ...item,
      categoryId: category.id,
      categoryLabel: category.label,
    })),
  );
}

export function normalizeSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function itemMatchesQuery(item, query, categoryLabel = '') {
  const normalized = normalizeSearch(query).trim();
  if (!normalized) return true;

  const haystack = normalizeSearch(
    [item.question, item.keywords, categoryLabel, answerToPlainText(item.blocks)].join(' '),
  );

  return normalized.split(/\s+/).every((token) => {
    if (token.length <= 3) {
      return new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(token)}(?:[^a-z0-9]|$)`).test(haystack);
    }
    return haystack.includes(token);
  });
}
