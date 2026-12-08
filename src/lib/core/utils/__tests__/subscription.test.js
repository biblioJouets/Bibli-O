import { getSuggestedPlan } from '../subscription';

describe('Logique Abonnement (getSuggestedPlan)', () => {

  it('Retourne "Aucune formule" sans jouet', () => {
    expect(getSuggestedPlan(0).name).toBe("Aucune formule");
  });

  it('Suggère la box au nombre de jouets, de 1 à 9', () => {
    expect(getSuggestedPlan(1)).toEqual({ name: "Box 1 Jouet", price: "20€", contactLink: null });
    expect(getSuggestedPlan(2).name).toBe("Box 2 Jouets");
    expect(getSuggestedPlan(3)).toMatchObject({ name: "Box 3 Jouets", price: "35€" });
    expect(getSuggestedPlan(6)).toMatchObject({ name: "Box 6 Jouets", price: "51€" });
    expect(getSuggestedPlan(9)).toMatchObject({ name: "Box 9 Jouets", price: "63€" });
  });

  it('Suggère "Sur devis (Maxi Box)" au-delà de 9 jouets', () => {
    const plan = getSuggestedPlan(10);
    expect(plan.name).toBe("Sur devis (Maxi Box)");
    expect(plan.contactLink).toBe("/contact");
    expect(plan.price).toBe("Sur mesure");
  });
});
