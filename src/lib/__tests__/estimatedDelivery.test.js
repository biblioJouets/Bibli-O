import {
  DELIVERY_DAYS_OFFSET,
  formatEstimatedDeliveryDate,
} from "../estimatedDelivery";

describe("formatEstimatedDeliveryDate", () => {
  it("expose un décalage de 4 jours, facile à ajuster", () => {
    expect(DELIVERY_DAYS_OFFSET).toBe(4);
  });

  it("affiche le 12 décembre quand on est le 8 décembre à Paris", () => {
    const dec8MorningParis = new Date("2026-12-08T10:00:00+01:00");
    expect(formatEstimatedDeliveryDate(dec8MorningParis)).toBe("12 décembre");
  });

  it("garde le même jour parisien en fin de soirée UTC", () => {
    // 8 déc. 22:30 UTC = 8 déc. 23:30 à Paris
    const lateUtcStillParisDay = new Date("2026-12-08T22:30:00Z");
    expect(formatEstimatedDeliveryDate(lateUtcStillParisDay)).toBe("12 décembre");
  });

  it("passe au jour suivant juste après minuit à Paris, même si UTC est encore la veille", () => {
    // 8 déc. 23:30 UTC = 9 déc. 00:30 à Paris
    const justAfterMidnightParis = new Date("2026-12-08T23:30:00Z");
    expect(formatEstimatedDeliveryDate(justAfterMidnightParis)).toBe("13 décembre");
  });

  it("franchit le changement de mois", () => {
    const dec30 = new Date("2026-12-30T12:00:00+01:00");
    expect(formatEstimatedDeliveryDate(dec30)).toBe("3 janvier");
  });
});
