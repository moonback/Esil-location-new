import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { formatEuros, parseDate } from "@/lib/pricing";

export type Brand = {
  company_name: string;
  address: string;
  phone: string | null;
  email: string | null;
  siteUrl: string;
};

export function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function frDate(iso: string): string {
  const d = parseDate(iso);
  return d ? format(d, "d MMMM yyyy", { locale: fr }) : iso;
}

const INK = "#141210";
const PAPER = "#fbfaf7";
const BRASS = "#a8843f";
const TAUPE = "#6b645a";

function layout(brand: Brand, title: string, body: string): string {
  const contact = [brand.address, brand.phone, brand.email].filter(Boolean).map(escapeHtml).join(" — ");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:${PAPER};font-family:Helvetica,Arial,sans-serif;color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e2d9ca">
<tr><td style="background:${INK};padding:28px 32px;color:${PAPER};font-family:Georgia,serif;font-size:20px;letter-spacing:4px">ESIL <span style="color:${BRASS}">&mdash;</span> LOCATION</td></tr>
<tr><td style="padding:32px">
<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 20px">${escapeHtml(title)}</h1>
${body}
</td></tr>
<tr><td style="border-top:1px solid #e2d9ca;padding:20px 32px;font-size:12px;color:${TAUPE}">${escapeHtml(brand.company_name)}${contact ? `<br>${contact}` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}

const p = (text: string) => `<p style="font-size:15px;line-height:1.6;margin:0 0 16px">${text}</p>`;
const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="background:${INK};color:${PAPER};text-decoration:none;padding:12px 22px;font-size:14px;display:inline-block">${escapeHtml(label)}</a></p>`;

type Line = { label: string; quantity: number; amountCents: number };
function linesTable(lines: Line[], totalLabel: string, totalCents: number): string {
  const rows = lines
    .map(
      (l) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #efe8dc">${escapeHtml(l.label)}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #efe8dc">${l.quantity}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #efe8dc">${escapeHtml(formatEuros(l.amountCents))}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin:8px 0 24px">
<tr><th align="left" style="padding:8px 0;border-bottom:1px solid ${INK}">Matériel</th><th align="right" style="padding:8px 0;border-bottom:1px solid ${INK}">Qté</th><th align="right" style="padding:8px 0;border-bottom:1px solid ${INK}">Montant</th></tr>
${rows}
<tr><td colspan="2" style="padding:10px 0;font-weight:bold">${escapeHtml(totalLabel)}</td><td align="right" style="padding:10px 0;font-weight:bold">${escapeHtml(formatEuros(totalCents))}</td></tr></table>`;
}

export type RequestSummary = {
  request_number: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  event_type: string;
  event_address: string;
  delivery_address: string | null;
  start_date: string;
  end_date: string;
  comment: string | null;
  estimated_total_cents: number;
  items: { product_name: string; quantity: number; line_total_cents: number }[];
};

const period = (start: string, end: string) => `du ${frDate(start)} au ${frDate(end)}`;

export function requestConfirmationEmail(brand: Brand, r: RequestSummary) {
  const subject = `Demande de devis ${r.request_number} bien reçue`;
  const body = [
    p(`Bonjour ${escapeHtml(r.first_name)},`),
    p(`Nous avons bien reçu votre demande de devis n° <strong>${escapeHtml(r.request_number)}</strong> pour votre événement (${escapeHtml(r.event_type)}) ${escapeHtml(period(r.start_date, r.end_date))}.`),
    linesTable(r.items.map((i) => ({ label: i.product_name, quantity: i.quantity, amountCents: i.line_total_cents })), "Montant estimatif", r.estimated_total_cents),
    p("Ce montant est indicatif et hors frais de livraison. <strong>Votre demande ne constitue pas une réservation</strong> : le matériel est réservé uniquement après acceptation du devis que nous allons vous adresser."),
    button(`${brand.siteUrl}/compte/demandes`, "Suivre mes demandes"),
  ].join("");
  return { subject, html: layout(brand, subject, body) };
}

export function adminNewRequestEmail(brand: Brand, r: RequestSummary, adminUrl: string) {
  const subject = `Nouvelle demande ${r.request_number} — ${r.first_name} ${r.last_name}`;
  const body = [
    p(`<strong>${escapeHtml(r.first_name)} ${escapeHtml(r.last_name)}</strong> — ${escapeHtml(r.email)} — ${escapeHtml(r.phone)}`),
    p(`${escapeHtml(r.event_type)}, ${escapeHtml(period(r.start_date, r.end_date))}<br>Adresse : ${escapeHtml(r.event_address)}${r.delivery_address ? `<br>Livraison : ${escapeHtml(r.delivery_address)}` : ""}`),
    linesTable(r.items.map((i) => ({ label: i.product_name, quantity: i.quantity, amountCents: i.line_total_cents })), "Estimation", r.estimated_total_cents),
    r.comment ? p(`Commentaire : ${escapeHtml(r.comment)}`) : "",
    button(adminUrl, "Ouvrir la demande"),
  ].join("");
  return { subject, html: layout(brand, subject, body) };
}

export type QuoteSummary = {
  quote_number: string;
  first_name: string;
  last_name: string;
  total_cents: number;
  valid_until: string;
  start_date: string;
  end_date: string;
};

export function quoteSentEmail(brand: Brand, q: QuoteSummary, link: string) {
  const subject = `Votre devis ${q.quote_number}`;
  const body = [
    p(`Bonjour ${escapeHtml(q.first_name)},`),
    p(`Veuillez trouver ci-joint notre devis n° <strong>${escapeHtml(q.quote_number)}</strong> pour une location ${escapeHtml(period(q.start_date, q.end_date))}, d'un montant total de <strong>${escapeHtml(formatEuros(q.total_cents))}</strong>.`),
    p(`Ce devis est valable jusqu'au ${escapeHtml(frDate(q.valid_until))}. Vous pouvez l'accepter ou le refuser en ligne :`),
    button(link, "Consulter et répondre au devis"),
    p(`Le matériel est réservé à l'acceptation du devis, sous réserve de disponibilité à cette date.`),
  ].join("");
  return { subject, html: layout(brand, subject, body) };
}

export function quoteAnswerCustomerEmail(brand: Brand, q: QuoteSummary, accepted: boolean) {
  const subject = accepted ? `Devis ${q.quote_number} accepté` : `Devis ${q.quote_number} refusé`;
  const body = accepted
    ? [
        p(`Bonjour ${escapeHtml(q.first_name)},`),
        p(`Merci, nous avons bien enregistré votre acceptation du devis n° <strong>${escapeHtml(q.quote_number)}</strong> (${escapeHtml(formatEuros(q.total_cents))}).`),
        p("Nous vérifions la disponibilité finale du matériel et vous confirmons la location très prochainement."),
      ]
    : [
        p(`Bonjour ${escapeHtml(q.first_name)},`),
        p(`Nous avons bien noté votre refus du devis n° <strong>${escapeHtml(q.quote_number)}</strong>. N'hésitez pas à nous contacter si vous souhaitez une nouvelle proposition.`),
      ];
  return { subject, html: layout(brand, subject, body.join("")) };
}

export function quoteAnswerAdminEmail(brand: Brand, q: QuoteSummary, accepted: boolean, adminUrl: string) {
  const subject = `${q.first_name} ${q.last_name} a ${accepted ? "accepté" : "refusé"} le devis ${q.quote_number}`;
  const body = [
    p(`Devis n° <strong>${escapeHtml(q.quote_number)}</strong> — ${escapeHtml(formatEuros(q.total_cents))} — ${escapeHtml(period(q.start_date, q.end_date))}.`),
    accepted ? p("Vous pouvez maintenant confirmer la location : la disponibilité du stock sera vérifiée.") : "",
    button(adminUrl, "Ouvrir le devis"),
  ].join("");
  return { subject, html: layout(brand, subject, body) };
}

export function adminContactEmail(
  brand: Brand,
  m: { name: string; email: string; phone: string; message: string },
  adminUrl: string,
) {
  const subject = `Nouveau message de ${m.name}`;
  const body = [
    p(`<strong>${escapeHtml(m.name)}</strong> — ${escapeHtml(m.email)}${m.phone ? ` — ${escapeHtml(m.phone)}` : ""}`),
    `<p style="font-size:15px;line-height:1.6;margin:0 0 16px;white-space:pre-line;border-left:3px solid ${BRASS};padding-left:12px">${escapeHtml(m.message)}</p>`,
    button(adminUrl, "Voir les messages"),
  ].join("");
  return { subject, html: layout(brand, subject, body) };
}

export function rentalConfirmedEmail(
  brand: Brand,
  r: { rental_number: string; first_name: string; start_date: string; end_date: string; delivery_address: string | null },
  items: { label: string; quantity: number }[],
) {
  const subject = `Location ${r.rental_number} confirmée`;
  const list = items.map((i) => `<li>${escapeHtml(i.label)} × ${i.quantity}</li>`).join("");
  const body = [
    p(`Bonjour ${escapeHtml(r.first_name)},`),
    p(`Votre location n° <strong>${escapeHtml(r.rental_number)}</strong> est confirmée ${escapeHtml(period(r.start_date, r.end_date))}. Le matériel suivant vous est réservé :`),
    `<ul style="font-size:15px;line-height:1.6;margin:0 0 16px;padding-left:20px">${list}</ul>`,
    r.delivery_address ? p(`Adresse : ${escapeHtml(r.delivery_address)}`) : "",
    p("Nous reviendrons vers vous pour organiser la livraison et le retour."),
  ].join("");
  return { subject, html: layout(brand, subject, body) };
}
