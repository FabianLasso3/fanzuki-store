import { CartLine } from '../models/cart.models';
import { formatCop, onlyDigits } from '../utils/text';

export interface ShippingDetails {
  readonly nombre: string;
  readonly cedula: string;
  readonly celular: string;
  readonly departamento: string;
  readonly ciudad: string;
  readonly direccion: string;
  readonly barrio: string;
  readonly indicaciones: string;
  readonly pago: string;
  readonly notas: string;
}

export interface OrderSummary {
  readonly storeName: string;
  readonly lines: readonly CartLine[];
  readonly subtotal: number;
  /** Envío gratis desde este valor (0 = sin envío gratis). */
  readonly freeShippingFrom: number;
}

/** Celular colombiano de 10 dígitos; acepta que lo escriban con +57 o con espacios. */
export function normalizeMobile(value: string): string {
  return onlyDigits(value).replace(/^57(?=3\d{9}$)/, '');
}

export function normalizeIdNumber(value: string): string {
  return onlyDigits(value);
}

export function whatsappLink(phone: string, text: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function describeLine({ product, quantity }: CartLine): string {
  const discount = product.oldPrice ? ` (con ${product.discount}% de descuento)` : '';
  const preorder = product.tag === 'soon' ? ' (llega pronto: quiero apartarlo)' : '';
  return `• ${quantity} x ${product.name} = ${formatCop(product.price * quantity)}${discount}${preorder}`;
}

/** Mensaje del pedido que llega al WhatsApp de la tienda, listo para hacer la guía. */
export function buildOrderMessage(order: OrderSummary, details: ShippingDetails): string {
  const freeShipping = order.freeShippingFrom > 0 && order.subtotal >= order.freeShippingFrom;
  const shipping = freeShipping
    ? `Gratis (compra desde ${formatCop(order.freeShippingFrom)})`
    : 'por confirmar';

  const sections = [
    `Hola ${order.storeName}, quiero hacer este pedido:`,
    order.lines.map(describeLine).join('\n'),
    `Subtotal: ${formatCop(order.subtotal)}\nEnvío: ${shipping}`,
    [
      '*Datos de envío*',
      `Nombre: ${details.nombre}`,
      `Cédula: ${normalizeIdNumber(details.cedula)}`,
      `Celular: ${normalizeMobile(details.celular)}`,
      `Departamento: ${details.departamento}`,
      `Ciudad: ${details.ciudad}`,
      `Dirección: ${details.direccion}`,
      `Barrio: ${details.barrio}`,
      ...(details.indicaciones ? [`Indicaciones: ${details.indicaciones}`] : []),
    ].join('\n'),
    [
      `Pago: ${details.pago || 'Contraentrega'}`,
      ...(details.notas ? [`Notas: ${details.notas}`] : []),
    ].join('\n'),
  ];
  return sections.join('\n\n');
}
