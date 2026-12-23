import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CartActionsService } from '../../../core/cart/cart-actions.service';
import { Product } from '../../../core/models/catalog.models';
import { ProductCardComponent } from './product-card.component';

const product = (overrides: Partial<Product> = {}): Product => ({
  id: 7,
  slug: 'producto-7',
  name: 'Figura Gojo',
  category: 'figuras',
  price: 65000,
  oldPrice: null,
  discount: 0,
  image: '',
  tag: 'new',
  rank: 0,
  stock: 2,
  description: '',
  series: 'Jujutsu Kaisen',
  ...overrides,
});

describe('ProductCardComponent', () => {
  let fixture: ComponentFixture<ProductCardComponent>;
  const added: Product[] = [];

  const render = async (item: Product, rank?: number): Promise<HTMLElement> => {
    fixture = TestBed.createComponent(ProductCardComponent);
    fixture.componentRef.setInput('product', item);
    if (rank) fixture.componentRef.setInput('rank', rank);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(() => {
    added.length = 0;
    TestBed.configureTestingModule({
      imports: [ProductCardComponent],
      providers: [
        provideRouter([]),
        {
          provide: CartActionsService,
          useValue: { add: (p: Product) => (added.push(p), true) },
        },
      ],
    });
  });

  it('muestra nombre, precio, etiqueta y unidades disponibles', async () => {
    const card = await render(product());
    expect(card.querySelector('.p-name')?.textContent).toBe('Figura Gojo');
    expect(card.querySelector('.p-price')?.textContent).toContain('$65.000');
    expect(card.querySelector('.tag-new')).not.toBeNull();
    expect(card.querySelector('.p-stock')?.textContent).toBe('Quedan 2 unidades');
  });

  it('muestra el precio anterior y el porcentaje cuando hay descuento', async () => {
    const card = await render(product({ price: 55000, oldPrice: 65000, discount: 15 }));
    expect(card.querySelector('.p-old')?.textContent).toBe('$65.000');
    expect(card.querySelector('.p-off')?.textContent).toBe('-15%');
  });

  it('cuando está agotado ofrece "Avísame cuando llegue" por WhatsApp en vez de agregar', async () => {
    const card = await render(product({ stock: 0 }));
    const link = card.querySelector<HTMLAnchorElement>('a.notify-btn');
    expect(card.querySelector('button.add-btn')).toBeNull();
    expect(link?.textContent).toContain('Avísame cuando llegue');
    expect(link?.href).toContain('https://wa.me/573154589693');
    expect(decodeURIComponent(link?.href ?? '')).toContain('avísame cuando vuelva a llegar');
  });

  it('agrega al carrito y confirma con "Agregado"', async () => {
    const card = await render(product(), 1);
    card.querySelector<HTMLButtonElement>('.add-btn')?.click();
    await fixture.whenStable();
    expect(added.map((p) => p.id)).toEqual([7]);
    expect(card.querySelector('.add-btn')?.textContent).toContain('Agregado');
    expect(card.querySelector('.rank-num.r1')).not.toBeNull();
  });
});
