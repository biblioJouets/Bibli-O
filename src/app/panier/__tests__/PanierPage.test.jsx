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
