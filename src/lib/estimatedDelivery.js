/** Jours ajoutés à aujourd'hui pour la livraison estimée. Passer à 5 si besoin. */
export const DELIVERY_DAYS_OFFSET = 4;

const PARIS_TZ = "Europe/Paris";

/**
 * Libellé de date de livraison estimée, en français (« 12 décembre »).
 * Le jour de référence est le calendrier Europe/Paris (identique serveur et navigateur),
 * puis le décalage est appliqué à midi UTC pour qu'aucune conversion de fuseau
 * ne fasse reculer la date d'un jour.
 */
export function formatEstimatedDeliveryDate(from = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: PARIS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(from);

  const read = (type) => Number(parts.find((part) => part.type === type)?.value);

  const estimated = new Date(
    Date.UTC(
      read("year"),
      read("month") - 1,
      read("day") + DELIVERY_DAYS_OFFSET,
      12,
      0,
      0,
      0,
    ),
  );

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(estimated);
}
