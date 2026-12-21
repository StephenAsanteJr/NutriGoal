import "server-only";
// Goal ticket pricing: the first ticket a member pays for in a calendar month is PRICES.ticketOneTime
// ($49.99, which covers the intake review); any more that month are PRICES.ticketFollowUp. Members use their included monthly ticket.

import { db } from "./db";
import { PRICES } from "./domain";

const monthStart = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();

export function paidTicketsThisMonth(userId: string) {
  return (db().prepare("SELECT COUNT(*) AS n FROM tickets WHERE user_id = ? AND paid_at >= ?").get(userId, monthStart()) as { n: number }).n;
}

export function ticketPriceFor(userId: string) {
  const followUp = paidTicketsThisMonth(userId) > 0;
  return { cents: followUp ? PRICES.ticketFollowUp : PRICES.ticketOneTime, followUp };
}
