import { db } from "./db";
import { config } from "./config";

export type BankDetails = { bankName: string; accountName: string; accountNumber: string };

export async function getBankDetails(): Promise<BankDetails> {
  const rows = await db.setting.findMany({
    where: { key: { in: ["bank_name", "bank_account_name", "bank_account_number"] } },
  });
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    bankName: m.bank_name || config.bank.bankName,
    accountName: m.bank_account_name || config.bank.accountName,
    accountNumber: m.bank_account_number || config.bank.accountNumber,
  };
}

export async function getDefaultDeliveryFee(): Promise<number> {
  const row = await db.setting.findUnique({ where: { key: "default_delivery_fee" } });
  const n = row ? parseInt(row.value, 10) : NaN;
  return Number.isFinite(n) ? n : config.defaultDeliveryFee;
}
