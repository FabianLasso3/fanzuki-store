import { FormControl } from '@angular/forms';

import { Product } from '../models/catalog.models';
import { ShippingDetails, buildOrderMessage, normalizeMobile, whatsappLink } from './order-message';
import {
  colombianIdNumber,
  colombianMobile,
  describeFormErrors,
  requiredText,
} from './shipping-form';

const gohan: Product = {
  id: 2,
  slug: 'producto-2',
  name: 'Figura Gohan',
  category: 'figuras',
  price: 64000,
  oldPrice: 75000,
  discount: 15,
  image: '',
  tag: '',
  rank: 1,
  stock: 1,
  description: '',
  series: 'Dragon Ball',
};

const details: ShippingDetails = {
  nombre: 'Ana Pérez',
  cedula: '1.085.123.456',
  celular: '+57 300 123 4567',
  departamento: 'Nariño',
  ciudad: 'Pasto',
  direccion: 'Calle 18 # 25-40',
  barrio: 'Centro',
  indicaciones: '',
  pago: 'Contraentrega (pago al recibir)',
  notas: 'Es para regalo',
};

describe('buildOrderMessage', () => {
  const message = buildOrderMessage(
    {
      storeName: 'Fanzuki Store',
      lines: [{ product: gohan, quantity: 1 }],
      subtotal: 64000,
      freeShippingFrom: 150000,
    },
    details,
  );

  it('incluye los productos, el descuento y el envío por confirmar', () => {
    expect(message).toContain('• 1 x Figura Gohan = $64.000 (con 15% de descuento)');
    expect(message).toContain('Subtotal: $64.000\nEnvío: por confirmar');
  });

  it('limpia cédula y celular y omite los campos opcionales vacíos', () => {
    expect(message).toContain('Cédula: 1085123456');
    expect(message).toContain('Celular: 3001234567');
    expect(message).not.toContain('Indicaciones:');
    expect(message).toContain('Notas: Es para regalo');
  });

  it('marca el envío gratis cuando se alcanza el mínimo', () => {
    const free = buildOrderMessage(
      { storeName: 'Fanzuki Store', lines: [], subtotal: 150000, freeShippingFrom: 150000 },
      details,
    );
    expect(free).toContain('Envío: Gratis (compra desde $150.000)');
  });
});

describe('utilidades de contacto', () => {
  it('quita el indicativo 57 solo si queda un celular válido', () => {
    expect(normalizeMobile('573001234567')).toBe('3001234567');
    expect(normalizeMobile('5712345')).toBe('5712345');
  });

  it('codifica el mensaje en el enlace de WhatsApp', () => {
    expect(whatsappLink('573154589693', 'Hola & chao')).toBe(
      'https://wa.me/573154589693?text=Hola%20%26%20chao',
    );
  });
});

describe('validadores del formulario de envío', () => {
  it('no acepta campos con solo espacios', () => {
    expect(requiredText(new FormControl('   '))).toEqual({ required: true });
    expect(requiredText(new FormControl('Ana'))).toBeNull();
  });

  it('valida celular y cédula colombianos', () => {
    expect(colombianMobile(new FormControl('300 123 4567'))).toBeNull();
    expect(colombianMobile(new FormControl('2001234567'))).toEqual({ mobile: true });
    expect(colombianIdNumber(new FormControl('12345'))).toEqual({ idNumber: true });
    expect(colombianIdNumber(new FormControl('1.085.123'))).toBeNull();
  });

  it('describe todos los errores en un solo mensaje', () => {
    expect(
      describeFormErrors([
        ['nombre', { required: true }],
        ['celular', { mobile: true }],
      ]),
    ).toBe('Falta: nombre. El celular debe tener 10 dígitos y empezar por 3.');
  });
});
