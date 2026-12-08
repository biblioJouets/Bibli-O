import React from 'react';
import { render, screen } from '@testing-library/react';
import PanierPage from '../page';
import { useCart } from '@/context/CartContext';
import { formatEstimatedDeliveryDate } from '@/lib/estimatedDelivery';

// --- MOCKS ---
jest.mock('@/context/CartContext');
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('next/link', () => ({ children, href }) => <a href={href}>{children}</a>);

jest.mock('next/image', () => ({ src, alt, fill, ...props }) => (
  <img src={src} alt={alt} {...props} />
));

jest.mock('@/components/ButtonBlue', () => ({ text }) => <button>{text}</button>);

function mockCart(items, extras = {}) {
  useCart.mockReturnValue({
    cart: { items },
    updateQuantity: jest.fn(),
    removeFromCart: jest.fn(),
    loading: false,
    planName: extras.planName ?? '',
    cartTotalDisplay: extras.cartTotalDisplay ?? '',
    ...extras,
  });
}

describe('Page Panier', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      json: async () => ({ balance: 0 }),
    });
  });

  it('Affiche "Votre coffre à jouets est vide" si le panier est vide', () => {
    mockCart([]);

    render(<PanierPage />);
    expect(screen.getByText(/Votre coffre à jouets est vide/i)).toBeInTheDocument();
  });

  it('Affiche la liste des produits, la formule et la livraison estimée', () => {
    const mockItems = [
      { id: 1, quantity: 1, product: { id: 10, name: "Lego Château", price: 50, reference: "L1" } },
      { id: 2, quantity: 1, product: { id: 11, name: "Poupée", price: 30, reference: "P1" } },
      { id: 3, quantity: 1, product: { id: 12, name: "Puzzle", price: 20, reference: "Z1" } },
    ];

    mockCart(mockItems, { planName: "Box 3 Jouets", cartTotalDisplay: "35€" });

    render(<PanierPage />);

    expect(screen.getByText("Lego Château")).toBeInTheDocument();
    expect(screen.getByText("Poupée")).toBeInTheDocument();
    expect(screen.getByText(/3 articles/i)).toBeInTheDocument();
    expect(screen.getByText("Box 3 Jouets")).toBeInTheDocument();
    expect(screen.getByText(/35€/)).toBeInTheDocument();
    expect(screen.getByText("OFFERTE")).toBeInTheDocument();
    expect(
      screen.getByText(`Livraison estimée le ${formatEstimatedDeliveryDate()}`)
    ).toBeInTheDocument();
  });

  it("affiche la valeur d'achat barrée des locations quand elle dépasse le forfait", () => {
    mockCart(
      [
        { id: 1, quantity: 1, intent: "RENTAL", product: { id: 10, name: "Lego", price: 39.99, reference: "L1" } },
        { id: 2, quantity: 1, intent: "RENTAL", product: { id: 11, name: "Poupée", price: 29.99, reference: "P1" } },
        { id: 3, quantity: 2, intent: "RENTAL", product: { id: 12, name: "Puzzle", price: 17.5, reference: "Z1" } },
        { id: 4, quantity: 1, intent: "PURCHASE", product: { id: 13, name: "Livre", price: 80, biblioPrice: 40, reference: "B1" } },
      ],
      { planName: "Box 3 Jouets", cartTotalDisplay: "35€" },
    );

    render(<PanierPage />);

    const amount = screen.getByText("104,98 €");
    expect(amount.tagName).toBe("DEL");
    expect(amount).toHaveClass("cart-plan-retail__amount");
    expect(amount.closest(".cart-plan-box")).not.toBeNull();
    expect(screen.getByText(/Valeur d'achat/i)).toBeInTheDocument();
  });

  it("masque la valeur d'achat barrée quand elle ne dépasse pas le prix mensuel", () => {
    mockCart(
      [
        { id: 1, quantity: 1, intent: "RENTAL", product: { id: 10, name: "Petit jouet", price: 20, reference: "L1" } },
      ],
      { planName: "Box 1 Jouet", cartTotalDisplay: "20€" },
    );

    render(<PanierPage />);

    expect(screen.queryByText(/Valeur d'achat/i)).not.toBeInTheDocument();
  });

  it("met à jour la valeur d'achat barrée quand la quantité change", () => {
    const items = [
      { id: 1, quantity: 1, intent: "RENTAL", product: { id: 10, name: "Lego", price: 39.99, reference: "L1" } },
    ];
    mockCart(items, { planName: "Box 1 Jouet", cartTotalDisplay: "20€" });

    const { rerender } = render(<PanierPage />);
    expect(screen.getByText("39,99 €").closest("del")).toBeInTheDocument();

    mockCart(
      [{ ...items[0], quantity: 3 }],
      { planName: "Box 3 Jouets", cartTotalDisplay: "35€" },
    );
    rerender(<PanierPage />);

    expect(screen.getByText("119,97 €").closest("del")).toBeInTheDocument();
    expect(screen.queryByText("39,99 €")).not.toBeInTheDocument();
  });

  it("n'affiche pas la livraison estimée pour une carte cadeau", () => {
    mockCart([
      {
        id: 1,
        quantity: 1,
        intent: "GIFT_CARD",
        customAmount: 40,
        giftMetadata: {},
      },
    ]);

    render(<PanierPage />);

    expect(screen.queryByText("OFFERTE")).not.toBeInTheDocument();
    expect(screen.queryByText(/Livraison estimée le/i)).not.toBeInTheDocument();
  });
});
