import "dotenv/config";

const res = await fetch(process.env.SHEET_WEBHOOK_URL, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    secret: process.env.SHEET_SECRET,
    name: "TEST Person",
    phone: "+923001234567",
    address: "TEST House 1, Street 2, Islamabad",
    additionalDetails: "=1+1",
    quantity: 2,
  }),
});

console.log(res.status, await res.text());
