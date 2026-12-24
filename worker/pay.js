// North York Catering: the small secure add-on that opens a Square payment page.
// It runs on Cloudflare Workers, not on the website. No secrets are written here.
//
// Settings (entered in Cloudflare, never in this file):
//   SQUARE_TOKEN        secret "Access token" from Square
//   SQUARE_LOCATION_ID  the North York Catering location
//   SQUARE_ENV          "production" for real money, anything else is practice
//
// Prices always come from prices.json on the website, never from the visitor.

const SITE = 'https://northyorkcatering.com';
const ALLOWED = [SITE, 'https://www.northyorkcatering.com'];
const SQUARE_VERSION = '2025-01-23';
// 15-minute windows from 7:00 am to 6:30 pm, written the same way as on the checkout page
const clock = (m) => (Math.floor(m / 60) % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (m < 720 ? ' am' : ' pm');
const WINDOWS = {};
for (let m = 420; m < 1110; m += 15) WINDOWS[clock(m) + ' to ' + clock(m + 15)] = [Math.floor(m / 60), m % 60];

class Refuse extends Error {} // a message that is safe to show the customer

const text = (v, max) => String(v === undefined || v === null ? '' : v).trim().slice(0, max);
const cents = (dollars) => Math.round(dollars * 100);

// The moment a delivery window starts, in Toronto time (summer or winter).
export function torontoTime(date, hour, minute) {
  const [y, m, d] = date.split('-').map(Number);
  const wanted = Date.UTC(y, m - 1, d, hour, minute);
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(new Date(wanted)).reduce((o, p) => { o[p.type] = Number(p.value); return o; }, {});
  const shown = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return new Date(wanted + (wanted - shown));
}

// Turns the visitor's cart into the order Square should charge.
export function buildOrder(body, prices, now) {
  const lines = Array.isArray(body.lines) ? body.lines : [];
  if (!lines.length || lines.length > 100) throw new Refuse('Your cart is empty or too large. Please call us.');

  let subtotal = 0;
  const lineItems = lines.map((l) => {
    const item = Object.prototype.hasOwnProperty.call(prices.items, l.id) ? prices.items[l.id] : null;
    if (!item) throw new Refuse('Something in your cart is no longer on the menu. Please remove it and try again.');
    const want = l.mode === 'lunch' ? 'single' : 'group';
    let sizes = item.sizes.filter((s) => s.kind === want);
    if (!sizes.length) sizes = item.sizes;
    const size = sizes.find((s) => s.name === l.size);
    if (!size) throw new Refuse('Please choose the size of ' + item.name + ' again.');
    const qty = Number(l.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 1000) throw new Refuse('Please check the quantity of ' + item.name + '.');
    if (qty < size.min) throw new Refuse(item.name + ' has a minimum of ' + size.min + '.');
    if (typeof size.price !== 'number') throw new Refuse(item.name + ' does not have a price online yet. Please call us to order it.');

    let unit = cents(size.price);
    const extras = (Array.isArray(l.addons) ? l.addons : []).map((a) => {
      const id = a && a.id;
      if (!item.addons.includes(id)) throw new Refuse('Please choose the extras for ' + item.name + ' again.');
      const extra = prices.addons[id];
      if (typeof extra.price !== 'number') throw new Refuse(extra.name + ' does not have a price online yet. Please call us to order it.');
      const people = extra.perPerson ? Number((/ for (\d+)/.exec(size.name) || [0, 1])[1]) : 1;
      unit += cents(extra.price) * people;
      return extra.name;
    });
    subtotal += unit * qty;

    const note = text([extras.join(', '), l.note].filter(Boolean).join(' | '), 500);
    const line = { name: text(item.name + ' (' + size.name + ')', 500), quantity: String(qty), base_price_money: { amount: unit, currency: 'CAD' } };
    if (note) line.note = note;
    return line;
  });

  const c = body.contact || {}, d = body.delivery || {};
  const name = text(c.name, 200), email = text(c.email, 200), phone = text(c.phone, 30);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone) throw new Refuse('Please fill in your name, email and phone number.');

  const pickup = d.method === 'pickup';
  const address = text(d.address, 300), postal = text(d.postal, 20);
  if (!pickup && (!address || !postal)) throw new Refuse('Please give the delivery address and postal code.');
  if (!pickup && subtotal < cents(prices.deliveryMin)) throw new Refuse('We deliver orders of $' + prices.deliveryMin.toFixed(2) + ' or more. Add more to your order, or choose pickup.');

  if (!Object.prototype.hasOwnProperty.call(WINDOWS, d.window) || !/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) throw new Refuse('Please choose a date and time.');
  const at = torontoTime(d.date, ...WINDOWS[d.window]);
  if (!(at.getTime() - now.getTime() >= prices.noticeHours * 3600000)) throw new Refuse('Please order at least ' + prices.noticeHours + ' hours ahead.');

  const guests = text(d.guests, 10), company = text(c.company, 200), notes = text(d.notes, 300);
  const summary = text([
    (pickup ? 'PICKUP ' : 'DELIVERY ') + d.date + ', ' + d.window,
    name + (company ? ' (' + company + ')' : ''), phone,
    pickup ? '' : address + ' ' + postal,
    guests ? guests + ' guests' : '', notes
  ].filter(Boolean).join(' | '), 500);

  const recipient = { display_name: name, email_address: email, phone_number: phone };
  const when = { recipient, schedule_type: 'SCHEDULED', note: summary };
  const fulfillment = pickup
    ? { type: 'PICKUP', pickup_details: Object.assign({ pickup_at: at.toISOString() }, when) }
    : { type: 'DELIVERY', delivery_details: Object.assign({ deliver_at: at.toISOString() }, when, { recipient: Object.assign({ address: { address_line_1: address, postal_code: postal, country: 'CA' } }, recipient) }) };

  const order = {
    line_items: lineItems,
    taxes: [{ uid: 'hst', name: 'HST', percentage: String(Math.round(prices.hst * 10000) / 100), scope: 'ORDER' }],
    fulfillments: [fulfillment]
  };
  const fee = pickup || subtotal >= cents(prices.deliveryFreeFrom) ? 0 : cents(prices.deliveryFee);
  if (fee) order.service_charges = [{ name: 'Delivery fee', amount_money: { amount: fee, currency: 'CAD' }, calculation_phase: 'SUBTOTAL_PHASE', taxable: true }];

  return { order, summary, email, subtotal, fee };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { 'Content-Type': 'application/json', Vary: 'Origin' };
    if (ALLOWED.includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
    }
    const reply = (status, data) => new Response(JSON.stringify(data), { status, headers });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST' || !ALLOWED.includes(origin)) return reply(403, { error: 'Not allowed.' });

    try {
      const raw = await request.text();
      if (raw.length > 60000) throw new Refuse('This order is too large to pay online. Please call us.');
      let body;
      try { body = JSON.parse(raw); } catch (e) { throw new Refuse('Something went wrong. Please try again.'); }

      const list = await fetch(SITE + '/prices.json', { cf: { cacheTtl: 60 } });
      if (!list.ok) throw new Error('price list ' + list.status);
      const { order, summary } = buildOrder(body, await list.json(), new Date());
      order.location_id = env.SQUARE_LOCATION_ID;

      const host = env.SQUARE_ENV === 'production' ? 'https://connect.squareup.com' : 'https://connect.squareupsandbox.com';
      const res = await fetch(host + '/v2/online-checkout/payment-links', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.SQUARE_TOKEN, 'Square-Version': SQUARE_VERSION, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotency_key: crypto.randomUUID(),
          order,
          payment_note: summary,
          checkout_options: { redirect_url: SITE + '/thanks.html' }
        })
      });
      const data = await res.json();
      if (!res.ok || !data.payment_link) {
        console.log('Square refused', res.status, JSON.stringify(data.errors));
        throw new Error('square ' + res.status);
      }
      return reply(200, { url: data.payment_link.url });
    } catch (e) {
      if (e instanceof Refuse) return reply(400, { error: e.message });
      console.log(String(e));
      return reply(502, { error: 'We could not open the payment page. Please try again, or call (647) 213-3355.' });
    }
  }
};
