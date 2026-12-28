import { createServer } from "node:http";

import { sendReceipt } from "./receipt.mjs";

const PRODUCTS = [
  { id: "mug", name: "Mug", price: 1200 },
  { id: "tote", name: "Tote bag", price: 2500 },
  { id: "cap", name: "Cap", price: 1800 },
];

const money = (cents) => `$${(cents / 100).toFixed(2)}`;

const page = (title, body) => `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><title>${title}</title>
<style>body{font:16px system-ui;max-width:560px;margin:40px auto}label{display:block;margin:12px 0}input{font:inherit;padding:6px}button{font:inherit;padding:8px 16px}</style>
</head><body><h1>${title}</h1>${body}</body></html>`;

function readOrder(form) {
  const items = PRODUCTS.map((product) => ({
    ...product,
    quantity: Math.max(0, Math.min(99, parseInt(form.get(product.id), 10) || 0)),
  })).filter((item) => item.quantity > 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const email = (form.get("email") || "").trim();
  const code = (form.get("code") || "").trim().toUpperCase();
  const discount = code === "SAVE10" ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discount;
  return { items, email, code, subtotal, discount, total };
}

const shop = (error = "") =>
  page(
    "Demo shop",
    `<p role="alert">${error}</p><form method="post" action="/order">
${PRODUCTS.map((p) => `<label>${p.name} (${money(p.price)}) <input type="number" min="0" max="99" name="${p.id}" value="0"></label>`).join("\n")}
<label>Discount code <input name="code"></label>
<label>Email <input type="email" name="email" required></label>
<button>Place order</button></form>`,
  );

const confirmation = (order) =>
  page(
    "Order placed",
    `<ul>${order.items.map((i) => `<li>${i.quantity} × ${i.name}: ${money(i.price * i.quantity)}</li>`).join("")}</ul>
${order.discount ? `<p>Discount: -${money(order.discount)}</p>` : ""}
<p>Total: <strong>${money(order.total)}</strong></p>
<p><a href="/">Back to shop</a></p>`,
  );

const server = createServer(async (request, response) => {
  const send = (status, html) => {
    response.writeHead(status, { "content-type": "text/html; charset=utf-8" });
    response.end(html);
  };
  if (request.method === "POST" && request.url === "/order") {
    let body = "";
    for await (const chunk of request) body += chunk;
    const order = readOrder(new URLSearchParams(body));
    if (order.items.length === 0) {
      return send(400, shop("Add at least one item."));
    }
    if (order.code && !order.discount) {
      return send(400, shop("That discount code is not valid."));
    }
    await sendReceipt(order);
    return send(200, confirmation(order));
  }
  if (request.url === "/") return send(200, shop());
  return send(404, page("Not found", ""));
});

server.listen(process.env.PORT || 4310, "127.0.0.1");
