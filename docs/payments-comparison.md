# Payment provider comparison

*Prepared 10 December 2026 for owner approval (masterplan Section 10 and Stage 5). Fees are as published on the dates checked and exclude VAT. Confirm every figure with the provider before signing: published rates change, and travel merchants are often priced individually.*

**Status:** the site runs on a **sandbox** provider. No real money moves, and every booking is marked "Test mode". Switching to a real provider needs the owner's choice below, a signed merchant agreement, and the provider's API keys added to Vercel as secrets.

## What East Africa Discover needs

1. **International cards** (Visa, Mastercard, Amex, Apple Pay): most travellers pay from abroad, usually in USD.
2. **Local mobile money** (M-Pesa, MTN, Airtel) for residents and domestic tourism.
3. **All four countries**: Kenya, Tanzania (including Zanzibar), Uganda, Rwanda.
4. **Marketplace payouts**: commission kept at source, the rest paid to each verified partner, with park fees and permits passed through in full. The commission engine already computes the split; the provider has to move the money.
5. **Refunds**, signed webhooks and settlement in USD as well as local currency.

## The options

| Provider | Countries we need it can serve as merchant | International cards | Local cards | Mobile money | Split payouts to partners | Notes |
|---|---|---|---|---|---|---|
| **Paystack** (Stripe-owned) | Kenya only | 3.8% | 2.9% | M-Pesa 1.5% | Yes (subaccounts, splits) | Holds a Central Bank of Kenya licence. KES or USD settlement; automatic payouts T+2. No Tanzania, Uganda or Rwanda. |
| **Stripe** | Kenya only, through Paystack ("extended network") | — | — | — | — | Not available to merchants registered in Tanzania, Uganda or Rwanda. Only relevant via Paystack. |
| **Flutterwave** | Kenya, Tanzania, Uganda, Rwanda | 4.8% | KE 3.2%, TZ/UG/RW 4.8% | KE 2.9%, TZ 2.5%, UG 3%, RW 3.5% | Yes (subaccounts; branch codes needed in TZ, UG, RW) | Widest coverage with published rates. Reported reserve of up to 10% for 180 days in its merchant terms; reported to hold no payment licence in Kenya (holds one in Tanzania). |
| **DPO Pay** (Network International) | 20+ African countries incl. all four | Quote-based | Quote-based | M-Pesa, Airtel, MTN | Not published; ask | Long-standing with East African lodges and safari operators; multi-currency. Sales-led onboarding. Third-party reports put fees at 2.9–4.5% cards, 1.5–3% mobile money. |
| **Pesapal** | Kenya, Uganda, Tanzania, Rwanda (and others) | Not published | Not published | Yes | Not published | Nairobi-based, strong locally; rates only by quote (its pricing page is offline). Single mobile-money payment capped at KSh 70,000 in Kenya, which is low for safaris. |
| **M-Pesa Daraja** (Safaricom) | Kenya | No | No | M-Pesa only, standard Paybill/Till tariff | B2C payouts available | Cheapest for M-Pesa, but card-free and Kenya-only. A complement, not a main provider. |

### Cost on the worked example

A $6,000 safari paid by a foreign card (commission $540 at 12%):

| Provider | Processing fee | Share of our $540 commission |
|---|---|---|
| Paystack (Kenya) | $228 (3.8%) | 42% |
| Flutterwave | $288 (4.8%) | 53% |
| DPO Pay | Quote (reported 2.9–4.5%: $174–$270) | 32–50% |

Processing fees on foreign cards take a large share of a 12% commission. This is why the processing-fee policy (absorbed, or passed to the partner as an itemised line) is a configurable setting in **Admin → Commission**, as the masterplan requires. The owner should decide it with these numbers in mind.

## Recommendation

**Primary: DPO Pay, if its quote is at or below Flutterwave's published rates. Otherwise Flutterwave.** Either covers all four countries, cards and mobile money with one integration. DPO is the most established with lodges and safari operators in the region, so partners will recognise it; Flutterwave publishes its prices and has documented split payments.

**Optional later: Paystack for Kenya** (lower card and M-Pesa fees, central bank licence) once Kenyan volume justifies a second integration. The adapter in `lib/payments` is built for more than one provider.

**Not recommended as primary:** Stripe (not available to East African merchants except Kenya via Paystack), Pesapal (no published rates; low mobile-money cap), Daraja alone (no cards).

## What the owner needs to do

1. Ask **DPO Pay** and **Flutterwave** for written quotes as a marketplace (cards, mobile money, payouts, reserve, chargeback fees, USD settlement), mentioning average booking values of $1,000–$8,000.
2. Choose one, and choose the **processing-fee policy** in Admin → Commission.
3. Confirm with an accountant how commission and processing fees are taxed in each country (`{{COMMISSION_TAX_RULES}}`), and whether the platform or the partner is merchant of record.
4. Sign the merchant agreement, complete KYB, and send me the provider name. I'll add its adapter behind `lib/payments` and ask you to add the keys to Vercel through a secure form, never in chat.

Until then, bookings work end to end in test mode and **no screen claims live payments, escrow or payouts**.

## Sources (checked 10 December 2026)

- Paystack transaction pricing: https://support.paystack.com/en/articles/2130306
- Stripe global availability (Kenya via Paystack extended network): https://stripe.com/global
- Flutterwave pricing for receiving payments, by country: https://flutterwave.com/ng/support/pricing/pricing-for-receiving-payment and https://flutterwave.com/rw/pricing
- Flutterwave split payments: https://developer.flutterwave.com/docs/split-payments
- DPO Pay: https://dpogroup.com/ and its guide for safari operators: https://dpogroup.com/blog/accepting-safari-deposits-tour-payments-via-dpo-pay-payment-links/
- Pesapal business FAQ: https://www.pesapal.com/business/faqs
- Third-party comparisons used only where providers publish nothing (treat as indicative): paymentreview.com (Pesapal vs Flutterwave), igamingpaymentsolutions.com (Flutterwave and DPO reviews), deepcodeinnovations.com (Africa payment gateways 2026).
