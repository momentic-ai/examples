const money = (cents) => `$${(cents / 100).toFixed(2)}`;

// Emails the customer a receipt. Off unless an email service is configured.
export async function sendReceipt(order) {
  const { EMAIL_API_URL, EMAIL_API_KEY } = process.env;
  if (!EMAIL_API_URL || !EMAIL_API_KEY) return;
  const lines = order.items.map(
    (item) =>
      `${item.quantity} x ${item.name}: ${money(item.price * item.quantity)}`,
  );
  await fetch(EMAIL_API_URL, {
    method: "POST",
    headers: {
      authorization: `Bearer ${EMAIL_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      to: order.email,
      subject: "Your demo shop receipt",
      text: [...lines, `Total charged: ${money(order.subtotal)}`].join("\n"),
    }),
  });
}
