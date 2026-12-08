/**
 * @jest-environment node
 */
import { GET } from '../route';
import { productService } from '@/lib/modules/products/product.service';

jest.mock('@/lib/modules/products/product.service', () => ({
  productService: { getAll: jest.fn() },
}));

describe('Flux Google Merchant', () => {
  it('s\'appuie sur productService.getAll', async () => {
    productService.getAll.mockResolvedValue([{
      id: 1,
      name: 'Petit Ours',
      description: 'Un ours',
      brand: 'BibliO',
      slug: 'biblio/petit-ours',
      stock: 2,
      price: 10,
      biblioPrice: 8,
      images: [],
    }]);

    const res = await GET();
    expect(res.status).toBe(200);
    expect(productService.getAll).toHaveBeenCalled();
    const xml = await res.text();
    expect(xml).toContain('<g:id>1</g:id>');
    expect(xml).toContain('8.00 EUR');
  });
});
