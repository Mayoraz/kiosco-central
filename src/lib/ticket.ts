// Generación de ticket para impresión
import { OrderItem } from './store';

export function generateTicketHTML(
  items: OrderItem[],
  total: number,
  paymentMethod: string,
  ticketNumber: number,
  isComanda: boolean = false
): string {
  const now = new Date();
  const fecha = now.toLocaleDateString('es-AR');
  const hora = now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

  const itemsHTML = items.map(item => {
    if (isComanda && item.product.category !== 'comidas') return '';
    return `
      <tr>
        <td style="text-align:left">${item.qty}x ${item.product.name}</td>
        <td style="text-align:right">$${(item.product.price * item.qty).toLocaleString('es-AR')}</td>
      </tr>
    `;
  }).filter(Boolean).join('');

  if (isComanda) {
    return `
      <div style="font-family:monospace;width:280px;padding:8px;font-size:14px">
        <div style="text-align:center;font-weight:bold;font-size:18px;border-bottom:2px dashed #000;padding-bottom:8px;margin-bottom:8px">
          🍳 COMANDA COCINA
        </div>
        <div style="font-size:12px;margin-bottom:8px">${fecha} ${hora} — #${ticketNumber}</div>
        <table style="width:100%;border-collapse:collapse">
          ${items.filter(i => i.product.category === 'comidas').map(item => `
            <tr><td style="font-size:18px;font-weight:bold;padding:4px 0">${item.qty}x ${item.product.name}</td></tr>
          `).join('')}
        </table>
        <div style="border-top:2px dashed #000;margin-top:8px;padding-top:4px;text-align:center;font-size:11px">
          Kiosco Central de la Isla
        </div>
      </div>
    `;
  }

  return `
    <div style="font-family:monospace;width:280px;padding:8px;font-size:13px">
      <div style="text-align:center;font-weight:bold;font-size:16px;margin-bottom:4px">
        KIOSCO CENTRAL
      </div>
      <div style="text-align:center;font-size:11px;border-bottom:1px dashed #000;padding-bottom:8px;margin-bottom:8px">
        La Isla — ${fecha} ${hora}
      </div>
      <div style="font-size:11px;margin-bottom:8px">Ticket #${ticketNumber}</div>
      <table style="width:100%;border-collapse:collapse">
        ${itemsHTML}
      </table>
      <div style="border-top:1px dashed #000;margin-top:8px;padding-top:8px">
        <table style="width:100%">
          <tr>
            <td style="font-weight:bold;font-size:16px">TOTAL</td>
            <td style="text-align:right;font-weight:bold;font-size:16px">$${total.toLocaleString('es-AR')}</td>
          </tr>
        </table>
        <div style="font-size:12px;margin-top:4px;padding:4px;background:#f0f0f0;text-align:center;font-weight:bold">
          ${paymentMethod === 'efectivo' ? '💵 EFECTIVO' : '📱 TRANSFERENCIA'}
        </div>
      </div>
      <div style="border-top:1px dashed #000;margin-top:8px;padding-top:4px;text-align:center;font-size:10px">
        ¡Gracias por su compra!
      </div>
    </div>
  `;
}

export function printTicket(html: string) {
  const printWindow = window.open('', '_blank', 'width=320,height=600');
  if (!printWindow) return;
  printWindow.document.write(`
    <html><head><title>Ticket</title></head>
    <body style="margin:0;padding:0">${html}</body></html>
  `);
  printWindow.document.close();
  printWindow.print();
  setTimeout(() => printWindow.close(), 1000);
}
