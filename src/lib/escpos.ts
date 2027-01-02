// Impresión ESC/POS via WebUSB para Hasar 181 (80mm)
// Fallback a window.print() si WebUSB no está disponible

import { OrderItem } from './store';

const ESC = 0x1b;
const GS = 0x1d;
const LF = 0x0a;

// Comandos ESC/POS
const INIT = [ESC, 0x40]; // Initialize printer
const BOLD_ON = [ESC, 0x45, 0x01];
const BOLD_OFF = [ESC, 0x45, 0x00];
const ALIGN_CENTER = [ESC, 0x61, 0x01];
const ALIGN_LEFT = [ESC, 0x61, 0x00];
const ALIGN_RIGHT = [ESC, 0x61, 0x02];
const DOUBLE_HEIGHT = [ESC, 0x21, 0x10];
const NORMAL_SIZE = [ESC, 0x21, 0x00];
const CUT = [GS, 0x56, 0x00]; // Full cut
const FEED_3 = [ESC, 0x64, 0x03]; // Feed 3 lines

const encoder = new TextEncoder();

function text(str: string): number[] {
  return Array.from(encoder.encode(str));
}

function line(str: string): number[] {
  return [...text(str), LF];
}

function dashes(): number[] {
  return line('─'.repeat(32));
}

function padLine(left: string, right: string, width = 42): number[] {
  const pad = width - left.length - right.length;
  return line(left + ' '.repeat(Math.max(1, pad)) + right);
}

const fmt = (n: number) => '$' + n.toLocaleString('es-AR');

export function buildTicketBytes(
  items: OrderItem[],
  total: number,
  paymentMethod: string,
  ticketNumber: number,
): number[] {
  const now = new Date();
  const fecha = now.toLocaleDateString('es-AR');
  const hora = now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

  const bytes: number[] = [
    ...INIT,
    ...ALIGN_CENTER,
    ...BOLD_ON,
    ...DOUBLE_HEIGHT,
    ...line('LA TRACTORIA'),
    ...NORMAL_SIZE,
    ...BOLD_OFF,
    ...line('Sandwiches & Panchos'),
    ...line(`${fecha} ${hora}`),
    ...ALIGN_LEFT,
    ...dashes(),
    ...line(`Ticket #${ticketNumber}`),
    ...dashes(),
  ];

  for (const item of items) {
    bytes.push(...padLine(
      `${item.qty}x ${item.product.name}`,
      fmt(item.product.price * item.qty),
    ));
  }

  bytes.push(
    ...dashes(),
    ...BOLD_ON,
    ...DOUBLE_HEIGHT,
    ...ALIGN_RIGHT,
    ...padLine('TOTAL', fmt(total)),
    ...NORMAL_SIZE,
    ...BOLD_OFF,
    ...ALIGN_CENTER,
    LF,
    ...BOLD_ON,
    ...line(paymentMethod === 'efectivo' ? '*** EFECTIVO ***' : '*** TRANSFERENCIA ***'),
    ...BOLD_OFF,
    ...dashes(),
    ...line('Gracias por su compra!'),
    ...FEED_3,
    ...CUT,
  );

  return bytes;
}

export function buildComandaBytes(
  items: OrderItem[],
  ticketNumber: number,
): number[] {
  const now = new Date();
  const hora = now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  const comidaItems = items.filter(i => i.product.category === 'comidas');
  if (comidaItems.length === 0) return [];

  const bytes: number[] = [
    ...INIT,
    ...ALIGN_CENTER,
    ...BOLD_ON,
    ...DOUBLE_HEIGHT,
    ...line('COMANDA COCINA'),
    ...NORMAL_SIZE,
    ...line(`${hora} — #${ticketNumber}`),
    ...BOLD_OFF,
    ...dashes(),
  ];

  for (const item of comidaItems) {
    bytes.push(
      ...BOLD_ON,
      ...DOUBLE_HEIGHT,
      ...ALIGN_LEFT,
      ...line(`${item.qty}x ${item.product.name}`),
      ...NORMAL_SIZE,
      ...BOLD_OFF,
    );
  }

  bytes.push(
    ...dashes(),
    ...ALIGN_CENTER,
    ...line('Kiosco Central de la Isla'),
    ...FEED_3,
    ...CUT,
  );

  return bytes;
}

// ─── WebUSB Printer Manager ───

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let cachedDevice: any = null;

export async function connectPrinter(): Promise<any | null> {
  if (cachedDevice) return cachedDevice;

  const nav = navigator as any;
  if (!nav.usb) {
    console.warn('WebUSB no disponible en este navegador');
    return null;
  }

  try {
    // Intentar reconectar a una impresora ya autorizada
    const devices = await nav.usb.getDevices();
    if (devices.length > 0) {
      cachedDevice = devices[0];
      return cachedDevice;
    }

    // Pedir al usuario que seleccione la impresora
    const device = await nav.usb.requestDevice({
      filters: [
        // Hasar — vendor IDs comunes para impresoras POS
        { classCode: 7 }, // Printer class
      ],
    });
    cachedDevice = device;
    return device;
  } catch {
    console.warn('No se seleccionó impresora');
    return null;
  }
}

export async function printViaUSB(bytes: number[]): Promise<boolean> {
  const device = await connectPrinter();
  if (!device) return false;

  try {
    await device.open();
    if (device.configuration === null) {
      await device.selectConfiguration(1);
    }
    await device.claimInterface(0);

    const data = new Uint8Array(bytes);
    // Buscar el endpoint OUT
    const iface = device.configuration!.interfaces[0];
    const endpoint = iface.alternate.endpoints.find((e: any) => e.direction === 'out');

    if (endpoint) {
      await device.transferOut(endpoint.endpointNumber, data);
    } else {
      // Fallback: control transfer
      await device.transferOut(1, data);
    }

    await device.close();
    return true;
  } catch (err) {
    console.error('Error imprimiendo por USB:', err);
    try { await device.close(); } catch { /* ignore */ }
    return false;
  }
}

// ─── Función principal de impresión (intenta WebUSB, fallback a window.print) ───

export async function smartPrint(
  items: OrderItem[],
  total: number,
  paymentMethod: string,
  ticketNumber: number,
  hasComida: boolean,
) {
  const ticketBytes = buildTicketBytes(items, total, paymentMethod, ticketNumber);

  // Intentar WebUSB primero
  const usbOk = await printViaUSB(ticketBytes);

  if (usbOk && hasComida) {
    const comandaBytes = buildComandaBytes(items, ticketNumber);
    if (comandaBytes.length > 0) {
      await new Promise(r => setTimeout(r, 500));
      await printViaUSB(comandaBytes);
    }
    return;
  }

  if (!usbOk) {
    // Fallback: impresión por ventana del navegador
    const { generateTicketHTML, printTicket } = await import('./ticket');
    const ticketHTML = generateTicketHTML(items, total, paymentMethod, ticketNumber);
    printTicket(ticketHTML);

    if (hasComida) {
      setTimeout(() => {
        const comandaHTML = generateTicketHTML(items, total, paymentMethod, ticketNumber, true);
        printTicket(comandaHTML);
      }, 500);
    }
  }
}
