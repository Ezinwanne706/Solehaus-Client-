/**
 * Single place for every setting. No .env file is needed: edit the values below.
 * (Safe to import from both server and client code: it contains no secrets.)
 */
export const config = {
  siteUrl: "http://localhost:3000", // change to your real domain when you deploy (used in email links)
  supportPhone: "07056493624",
  supportWhatsapp: "2347056493624",
  supportEmail: "",
  bank: {
    bankName: "VFD",
    accountName: "Emmanuel Ezinwanne Sam",
    accountNumber: "1015369118",
  },
  defaultDeliveryFee: 6000,
  // Optional. Leave host empty and no emails are sent (the order page still updates live).
  smtp: { host: "", port: 587, user: "", pass: "", from: "SOLEHAUS <orders@solehaus.com>" },
};
