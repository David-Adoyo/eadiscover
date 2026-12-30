/**
 * Policies and rules, written from how the site actually works (lib/commerce,
 * lib/partner, lib/moments, lib/fx, supabase/migrations). Owner details that are
 * still placeholders (company name, address, governing law) are named as such
 * and never invented. These need review by a lawyer in each market before launch.
 *
 * Body lines: plain strings are paragraphs; strings starting "- " are list items;
 * "**Label:** text" starts a paragraph with a bold label.
 */
export type LegalSection = { id: string; h: string; body: string[] };
export type LegalDoc = { slug: string; title: string; short: string; lede: string; updated: string; sections: LegalSection[] };

export const LEGAL_UPDATED = '30 December 2026';

import { site, isPlaceholder, companyReady } from '@/config/site';

const c = site.company;
const set = (v: string) => !isPlaceholder(v);
/** Who operates the site, from config. Never invents a value. */
function companyClause() {
  if (!set(c.legalName)) return 'The registered name, number and address of the operating company are being finalised. They will be shown here and on the Contact page before online payment opens. Until then, nothing is charged, and you can reach us through the contact form.';
  const bits = [set(c.registrationNumber) ? `company number ${c.registrationNumber}` : '', set(c.registeredCountry) ? `registered in ${c.registeredCountry}` : '', set(c.registeredAddress) ? `registered office ${c.registeredAddress}` : ''].filter(Boolean);
  return `East Africa Discover is operated by ${c.legalName}${bits.length ? ` (${bits.join(', ')})` : ''}. In these terms, "we" and "us" means ${c.legalName}.${companyReady() ? '' : ' Our remaining registered details will be published here before online payment opens.'}`;
}
function controllerClause() {
  return set(c.legalName)
    ? `${c.legalName}${set(c.registeredAddress) ? `, ${c.registeredAddress},` : ''} is the controller of your personal data on this site and decides how it is used.${set(c.dataProtectionRegistration) ? ` Data protection registration: ${c.dataProtectionRegistration}.` : ''} Contact us through the contact form${set(c.contactEmail) ? ` or at ${c.contactEmail}` : ''} for any privacy request.`
    : 'East Africa Discover decides how your data is used on this site. The registered name and address of the operating company are being finalised and will be published here and on the Contact page before online payment opens. Until then, contact us through the contact form for any privacy request.';
}
function partnerLawClause() {
  return set(c.governingLaw)
    ? `These terms are governed by ${c.governingLaw}. Your partner agreement may set out how disputes are resolved.`
    : 'The governing law and where disputes are heard will be stated here when the operating company’s registered details are published, before online payment opens.';
}
function lawClause() {
  return set(c.governingLaw)
    ? `These terms are governed by ${c.governingLaw}.`
    : 'The law that governs these terms and the courts that can hear disputes will be stated here when the operating company’s registered details are published, before online payment opens.';
}

const terms: LegalDoc = {
  slug: 'terms', title: 'Terms of use', short: 'Terms',
  lede: 'The rules for using East Africa Discover: what we do, what our partners do, and what we each promise. Written to be read, not skimmed past.',
  updated: LEGAL_UPDATED,
  sections: [
    { id: 'who', h: 'Who we are', body: [
      'East Africa Discover is an online marketplace for travel in Kenya, Tanzania (including Zanzibar), Uganda and Rwanda. We publish destination guides and connect travellers with local travel companies and guides that we have verified ("partners").',
      companyClause(),
    ] },
    { id: 'role', h: 'What we do, and what partners do', body: [
      '**We run the marketplace.** We verify partners, publish their trips, take enquiries and bookings, and handle payments once they are live.',
      '**Partners run the trips.** The partner named on a trip is the operator of that trip. They set its route, price, inclusions and cancellation policy, and they are responsible for delivering it safely, legally and as described.',
      'When you book, your contract for the trip itself is with the partner. Your agreement with us covers your use of the site, our booking and payment service, and the promises in these terms.',
      'We are not a tour operator, airline or insurer, and we do not sell flights or travel insurance.',
    ] },
    { id: 'using', h: 'Using the site', body: [
      'You can browse, read the guides, plan a journey and send enquiries without an account. You must be 18 or over to make a booking or open a partner account.',
      'Please do not:',
      '- copy the site’s guides or photographs for your own publication without permission;',
      '- try to break, overload or get round the site’s security, or access accounts and data that are not yours;',
      '- use the site to send spam, or to contact partners about trips found here and then book outside the site to avoid our service;',
      '- post anything unlawful, false, abusive or that belongs to someone else.',
      'We may suspend an account that breaks these rules. Where we can, we will tell you why first.',
    ] },
    { id: 'accounts', h: 'Accounts and sign-in', body: [
      'You can sign in with a one-time link sent to your email address or, if you set one, a password of at least 12 characters. Passwords are stored only as a secure hash by our sign-in provider. Keep access to your email account secure: anyone who can open your email can sign in with a link or reset your password.',
      'Your account lets you keep saved places across devices, follow your trip requests by their reference, see your bookings and messages, review completed trips and share Moments.',
    ] },
    { id: 'booking', h: 'Enquiries and bookings', body: [
      '**Enquiries.** Sending an enquiry or a journey plan does not commit you to anything. A journey plan is read by our team, who reply by email. An enquiry about a partner’s trip goes to that partner, who replies in your messages on East Africa Discover.',
      '**All contact stays here.** Every message, booking and payment between you and a partner goes through East Africa Discover. Phone numbers, email addresses, links, social handles and payment details are removed from messages, and partners never see your email address. This keeps a record of what was agreed, so we can help if something goes wrong, and keeps your booking covered by our protection.',
      '**Instant booking.** Some trips can be booked straight away. Your place is held for 30 minutes while you pay. If payment is not completed in that time, the place is released.',
      '**Booking on request.** For other trips, the partner has 48 hours to accept or decline. If they accept, your place is held for 48 hours while you pay.',
      '**Confirmation.** A booking is confirmed only when payment is received within the hold and we show it as confirmed. If a payment arrives after a hold has expired, we refund it in full rather than confirm a trip without a place.',
      '**Online payment is not live yet.** Until our payment provider is connected, bookings run in test mode, no real card is charged, and every trip starts as an enquiry.',
    ] },
    { id: 'prices', h: 'Prices and currency', body: [
      'The price shown on a trip is the price you pay. Our commission is paid by the partner out of their share and is never added on top.',
      'Prices can vary by season and group size. The booking total uses the row of the trip’s price table that matches your dates and group. Where national park fees, permits or government charges apply, partners can show them on their own line so you can see them.',
      'You pay in the currency the partner sets for the trip. Conversions into other currencies are approximate, use exchange rates refreshed about twice a day, and are for guidance only. Your bank may also charge for paying in a foreign currency.',
      'If we show a price in error, we will tell you before your booking is confirmed and you can choose not to go ahead.',
    ] },
    { id: 'changes', h: 'Cancellations, changes and refunds', body: [
      'Each trip shows the partner’s own cancellation policy before you book, and that policy applies to your booking. Our Cancellation & refunds page explains how cancellations, refunds and changes are handled.',
    ] },
    { id: 'trip', h: 'Your trip', body: [
      'You are responsible for having a valid passport, visas or electronic travel authorisations, required vaccinations and suitable travel insurance. Each country guide links to the official sources and shows the date we last checked them. Rules change, so always check the official source before you travel.',
      'Wildlife is wild. Sightings, crossings and weather can never be guaranteed, and season information on the site describes what is likely, not what is certain.',
      'Follow your guide’s safety instructions, park rules and local laws. A partner may refuse to continue a trip with someone who puts themselves or others at risk.',
    ] },
    { id: 'content', h: 'Our content', body: [
      'The guides are researched from official and specialist sources, which we link with the date we checked them. We work to keep them accurate, but they are general information, not professional advice.',
      'Photographs are licensed and credited on the Photo credits page. Anything shown as an example is labelled "Sample", and a photo that does not come from the trip’s partner is labelled "Illustrative photo".',
      'Trips, descriptions and partner photos are provided by partners. We review them before publishing, but partners are responsible for their accuracy.',
    ] },
    { id: 'yours', h: 'What you share with us', body: [
      'If you share a Moment, a photo or a message, you confirm you have the right to share it and that anyone clearly identifiable in your photos agreed. You keep ownership. You give us permission to show it on the site and in our newsletters as described when you submit it. Social media and advertising use is a separate, optional choice.',
      'You can withdraw a Moment at any time from your account.',
    ] },
    { id: 'reviews', h: 'Reviews', body: [
      'Only the traveller on a completed booking can review that trip, once. We check every review before it appears, and publish genuine, on-topic reviews whether they are good or bad. We do not edit what travellers write. We reject spam, abuse, personal or contact details, and reviews about something other than the trip, and tell the reviewer.',
      'Partners can reply once, publicly. Nobody, including partners, can pay for, remove or reorder genuine reviews. We never write or commission reviews ourselves.',
    ] },
    { id: 'liability', h: 'Our responsibility to you', body: [
      'We are responsible for running the site and our booking and payment service with reasonable care and skill. Partners are responsible for the trips they run.',
      'Nothing in these terms limits any right you have under the consumer law that applies to you, or our liability where the law does not allow it to be limited, such as for death or personal injury caused by negligence, or for fraud.',
      'Otherwise, we are not responsible for losses that were not reasonably foreseeable, or for losses caused by events outside our reasonable control.',
    ] },
    { id: 'complaints', h: 'Complaints', body: [
      'If something goes wrong during a trip, tell the partner straight away so they can put it right while you are there. If it is not resolved, contact us: a person reads every message, and we will work with you and the partner towards a fair outcome.',
    ] },
    { id: 'law', h: 'Changes and governing law', body: [
      'We may update these terms as the site develops. The date at the top shows when they last changed. Changes do not affect bookings already confirmed.',
      lawClause() + ' If you are a consumer, you can also rely on the mandatory protections of the country where you live.',
    ] },
  ],
};

const privacy: LegalDoc = {
  slug: 'privacy', title: 'Privacy policy', short: 'Privacy',
  lede: 'What we collect, why, who sees it, how long we keep it, and how to have it deleted. We collect as little as we can to run the service.',
  updated: LEGAL_UPDATED,
  sections: [
    { id: 'summary', h: 'In short', body: [
      '- We use your details to answer your enquiries, run your bookings and keep your account working.',
      '- Partners see only what they need for your trip.',
      '- We do not sell your data, and we do not use advertising trackers.',
      '- You can ask to see, correct or delete your data at any time.',
    ] },
    { id: 'controller', h: 'Who is responsible for your data', body: [
      controllerClause(),
    ] },
    { id: 'collect', h: 'What we collect', body: [
      '**Enquiries and journey plans:** your name, email address, the message you write and your travel preferences (places, dates, group size, budget, travel style, interests). If you choose to be contacted by WhatsApp or phone, your number and, if you give it, the country you live in. Only our team sees your number; it is never passed to partners.',
      '**Newsletter and "keep me posted" sign-ups:** your email address and what you asked to hear about.',
      '**Account:** your email address and display name. You can sign in with a one-time email link or, if you set one, a password. Passwords are stored only as a secure hash by our sign-in provider, never in readable form.',
      '**Bookings:** the trip, dates, number of travellers, price, currency, booking reference and payment status. Card details are handled by our payment provider and never stored by us.',
      '**Saved places:** kept on your device, and in your account if you sign in.',
      '**Messages:** what you and a partner write to each other about a trip. Contact and payment details are removed before a message is saved. Our team can read messages to keep the marketplace safe and resolve problems.',
      '**Reviews:** your rating, review and the display name you chose, linked to the completed booking it is about.',
      '**Moments:** your photos, story, display name and the consents you gave. Location data (GPS) is removed from photos when they are uploaded.',
      '**Partners:** business and contact details, verification documents (identity, registration, licence, insurance, references) and payout bank details.',
      '**Technical data:** anonymous page-view counts, anonymous counts of actions such as searches and sent requests (never what you typed), and error reports. To stop abuse, we briefly record a limited count of form submissions per IP address or account; these counts expire within hours.',
    ] },
    { id: 'why', h: 'Why we use it, and our legal basis', body: [
      '- To answer your enquiry and run your booking: because you asked us to, and to perform our contract with you.',
      '- To verify partners and keep the marketplace safe: our legitimate interest in protecting travellers, and legal obligations around fraud and payments.',
      '- To send newsletters: only with your consent, which you can withdraw with one click or by asking us.',
      '- To keep records of bookings and payments: legal obligations on tax and accounting.',
      '- To fix errors and understand which pages are used: our legitimate interest in running a working site, using data that does not identify you.',
    ] },
    { id: 'share', h: 'Who we share it with', body: [
      '**Partners.** When you enquire about or book a partner’s trip, they receive what they need to plan and run it: your first name, dates, number of travellers, the trip and any requests you made, and on a confirmed booking the lead traveller’s full name (park permits need it). Partners never receive your email address or phone number; all contact goes through messages on East Africa Discover.',
      '**Service providers** who process data for us under contract:',
      '- Supabase: our database, sign-in and file storage. The database is hosted in the European Union (Paris).',
      '- Vercel: hosts the website and counts page views without cookies.',
      '- Resend: sends our emails.',
      '- Sentry: receives error reports so we can fix faults. It is set up not to collect IP addresses, cookies or form contents.',
      '- Our payment provider, once connected, which will be named here.',
      'We share data with authorities only where the law requires it. We never sell personal data.',
    ] },
    { id: 'transfers', h: 'International transfers', body: [
      'Our providers may process data outside the country you live in, including in the European Union and the United States. Where data leaves its home country, we rely on the protections the law requires, such as contractual safeguards.',
    ] },
    { id: 'keep', h: 'How long we keep it', body: [
      '- Enquiries: for as long as we are in conversation, then up to two years so we can pick up where we left off, unless you ask us to delete them sooner.',
      '- Newsletter sign-ups: until you unsubscribe.',
      '- Accounts: until you ask us to close them.',
      '- Booking and payment records: as long as tax and accounting law requires, usually several years.',
      '- Partner verification documents: while the partner is active, then as long as needed for legal claims.',
      '- Moments: until you withdraw them.',
    ] },
    { id: 'rights', h: 'Your rights', body: [
      'Depending on where you live, data-protection law gives you the right to see the data we hold about you, correct it, delete it, object to or restrict how we use it, take a copy with you, and withdraw consent at any time.',
      'These rights come from, among others, Kenya’s Data Protection Act 2019, Tanzania’s Personal Data Protection Act 2022, Uganda’s Data Protection and Privacy Act 2019, Rwanda’s law on the protection of personal data and privacy (2021), and the UK and EU GDPR.',
      'To use any of them, contact us. We will reply within the time the law allows. We may keep records of completed bookings where the law requires it. You can also complain to the data-protection regulator in your country.',
    ] },
    { id: 'security', h: 'Security', body: [
      'Every connection to the site is encrypted. Database tables are locked so each person can only reach their own records, partner documents are stored privately and only our verification team can open them, and access by our team is limited and logged.',
    ] },
    { id: 'children', h: 'Children', body: [
      'The site is not intended for children under 18 to use on their own, and we do not knowingly collect their data. A parent or guardian can include children in a booking.',
    ] },
    { id: 'changes', h: 'Changes to this policy', body: [
      'If we change how we use your data, we will update this page and, where the change matters, tell you by email before it applies.',
    ] },
  ],
};

const cookies: LegalDoc = {
  slug: 'cookies', title: 'Cookie policy', short: 'Cookies',
  lede: 'We use very few cookies, all of them needed for the site to work. No advertising cookies and no cross-site tracking.',
  updated: LEGAL_UPDATED,
  sections: [
    { id: 'what', h: 'What cookies are', body: [
      'Cookies are small files a website saves in your browser. Similar storage on your device ("local storage") works the same way. We list both here.',
    ] },
    { id: 'use', h: 'What we use', body: [
      '**Sign-in cookies (essential).** Set only when you sign in, so the site knows it is you from page to page. Their names start "sb-". They are removed when you sign out.',
      '**Currency choice (local storage, "ead:currency").** Remembers which currency you chose for approximate price conversions.',
      '**Saved places (local storage, "ead:saved:v1").** Keeps the places and trips you saved on this device. If you sign in, they are also kept in your account.',
      'None of these are shared with other websites.',
    ] },
    { id: 'analytics', h: 'Analytics and error monitoring', body: [
      '**Page views (Vercel Web Analytics).** Counts which pages are visited, and how often actions such as a search, a filter or a sent request happen, without using cookies or storing anything on your device. We never send what you type, your name or your email address. Visits cannot be linked to you or followed across other sites.',
      '**Error reports (Sentry).** If a page breaks, a report of the fault is sent so we can fix it. It is set up not to collect IP addresses, cookies or what you type into forms, and it stores nothing on your device unless an error happens.',
    ] },
    { id: 'none', h: 'What we do not use', body: [
      '- No advertising or retargeting cookies.',
      '- No social media tracking pixels.',
      '- No selling or sharing of browsing data.',
      'If we ever want to add anything that is not essential, we will ask for your consent first and update this page.',
    ] },
    { id: 'control', h: 'How to control them', body: [
      'You can delete cookies and local storage in your browser settings at any time. If you block sign-in cookies, you can still browse and enquire, but you will not be able to stay signed in.',
    ] },
  ],
};

const cancellation: LegalDoc = {
  slug: 'cancellation', title: 'Cancellation & refunds', short: 'Cancellation & refunds',
  lede: 'How cancelling works, how refunds are paid and what happens if a partner has to change your trip. Each trip also shows its own cancellation policy before you book.',
  updated: LEGAL_UPDATED,
  sections: [
    { id: 'policy', h: 'The trip’s own policy applies', body: [
      'Each partner sets a cancellation policy for each trip: for example, how much is refundable depending on how long before departure you cancel. It is shown on the trip page under "Cancellation", before you book, and it applies to your booking.',
      'Park fees and permits can have stricter rules set by the authorities that issue them. Gorilla and chimpanzee permits, for example, are often non-refundable once issued. Where this applies, the partner should say so in their policy.',
    ] },
    { id: 'before', h: 'Before your booking is confirmed', body: [
      '- Enquiries can be withdrawn at any time, at no cost.',
      '- An instant booking that is not paid within 30 minutes is released automatically. Nothing is charged.',
      '- A booking request can be withdrawn while the partner is deciding. If they accept and you do not pay within 48 hours, the place is released and nothing is charged.',
    ] },
    { id: 'you', h: 'If you cancel a confirmed booking', body: [
      'Contact us or the partner as soon as you can, quoting your booking reference. The refund follows the trip’s cancellation policy at the date you cancel.',
      'If the partner keeps a cancellation fee under their policy, you are refunded the rest. Our commission is adjusted so we never keep more than our share of what the partner retains.',
    ] },
    { id: 'partner', h: 'If the partner cancels or makes a major change', body: [
      'If a partner cancels your trip, you receive a full refund. If they need to make a major change, such as different dates or a different main destination, you can accept the change or cancel for a full refund.',
      'Minor changes, such as a different vehicle or a comparable lodge, can happen and do not give a right to a refund, but the partner should tell you as early as they can.',
      'If something outside anyone’s control stops a trip from going ahead safely, such as official advice against travel, natural disasters or park closures, we will work with the partner to offer new dates or a refund, in line with the law that applies.',
    ] },
    { id: 'how', h: 'How refunds are paid', body: [
      '- Refunds go back to the payment method you used, in the currency you paid.',
      '- We start a refund as soon as it is agreed. Your bank or card provider then usually takes a few working days to show it.',
      '- We do not refund currency conversion charges made by your own bank.',
      '- A payment that arrives after a booking hold has expired is refunded in full, automatically.',
    ] },
    { id: 'insurance', h: 'Travel insurance', body: [
      'We strongly recommend travel insurance that covers cancellation, medical care and emergency evacuation from the moment you book. We do not sell insurance.',
    ] },
    { id: 'today', h: 'While online payment is in test mode', body: [
      'Online payment is not live yet, so no real money is taken through the site. Trips are arranged by enquiry with the partner, and the payment and cancellation terms the partner gives you in writing apply.',
    ] },
  ],
};

const partnerTerms: LegalDoc = {
  slug: 'partner-terms', title: 'Partner terms', short: 'Partner terms',
  lede: 'The rules for travel companies and guides who list on East Africa Discover. This is a summary of the partner agreement: your full agreement, including your commission rate, is in your partner portal.',
  updated: LEGAL_UPDATED,
  sections: [
    { id: 'who', h: 'Who can join', body: [
      'Safari and tour companies, lodges and camps, and independent guides that are legally registered and licensed to operate in Kenya, Tanzania (including Zanzibar), Uganda or Rwanda.',
    ] },
    { id: 'verify', h: 'Verification', body: [
      'Before you can publish, a person on our team checks:',
      '- identity of the person responsible for the business;',
      '- business registration in the country you operate in;',
      '- a current tourism licence from the national regulator;',
      '- liability insurance that is current for the trips you sell;',
      '- for independent guides, a professional guiding certificate;',
      '- two references, whom we contact;',
      '- payout bank details in the name of the verified business.',
      'We may also arrange a site visit or video call. Documents are stored privately and only our verification team can open them. You must tell us if anything changes, such as a licence or insurance expiring. We may pause your listings until it is renewed.',
    ] },
    { id: 'listings', h: 'Listings', body: [
      '- Describe each trip accurately: route, accommodation, inclusions, exclusions, group size and the physical demands.',
      '- Show a full price table by season and group size, and list park fees, permits and government charges separately where they apply.',
      '- Publish a clear cancellation policy for each trip.',
      '- Upload only photos you took or have permission to use, and that show what travellers will actually get.',
      '- Follow the standards in our House rules, including those on wildlife and communities.',
      'Every new trip, and every change to a live trip, is reviewed by our team before it is published.',
    ] },
    { id: 'bookings', h: 'Bookings', body: [
      '- For trips booked on request, accept or decline within 48 hours.',
      '- Honour every confirmed booking at the price and on the terms shown when it was made.',
      '- Give our team a working emergency contact for every trip. We hold it privately and use it to reach you if a traveller needs urgent help; it is not shown to travellers.',
      '- If you must cancel or make a major change, tell us and the traveller straight away. Travellers are then entitled to a full refund if they do not accept the change.',
    ] },
    { id: 'contact', h: 'Contact with travellers', body: [
      'All contact with travellers you meet through East Africa Discover happens on East Africa Discover, from the first enquiry until the trip is over.',
      '- Reply to enquiries and booking questions in your messages. Travellers’ email addresses and phone numbers are not shared with you, and yours are not shared with them.',
      '- Do not put phone numbers, email addresses, website links, social media handles, messaging apps or payment details (including M-Pesa till or paybill numbers) in messages, listings or your public profile. Our filter refuses them, and attempts are recorded.',
      '- Do not ask or encourage a traveller to book, pay or talk outside East Africa Discover. Taking a booking off the platform breaks these terms and removes the traveller’s protection.',
      '- Meeting points, joining instructions and everything a traveller needs for the trip go in your listing or in messages, written without contact details. Our team can pass on anything urgent.',
      'Repeated attempts to share contact details or move bookings elsewhere may lead us to pause your listings or end your partnership. Commission remains due on any booking that started on East Africa Discover and was completed elsewhere.',
    ] },
    { id: 'commission', h: 'Commission', body: [
      'We earn a commission on each booking made through the site. It is a percentage of the commissionable amount: your own services, such as accommodation, transport, guiding, activities and meals.',
      '**Pass-through costs carry no commission:** national park and conservation fees, gorilla and chimpanzee permits, other government-set fees, and taxes collected for the authorities.',
      '- Your rate is set out in your partner agreement and shown on every booking in your portal.',
      '- The rate is fixed at the moment each booking is made. A later change never affects past bookings.',
      '- If a traveller is refunded in full, our commission is reversed in full. If you keep a cancellation fee, commission applies only in proportion to what you keep.',
      '- How payment-processing fees are handled is set out in your agreement and shown as its own line.',
      'Your portal shows for every booking the gross amount, pass-through costs, commissionable amount, commission rate, commission, any processing fee and your net payout. Monthly statements download as CSV today; PDF statements will be added with the live payment provider.',
    ] },
    { id: 'payouts', h: 'Payments to you (settlement)', body: [
      'When online payment is live, travellers pay East Africa Discover, acting as your payment collection agent, and we pay you your net payout: the amount the traveller paid, less our commission, less any processing fee your agreement assigns to you, less refunds.',
      '- Payouts go only to the bank account verified in your name, in the currency of the trip unless your agreement says otherwise.',
      '- Each payout is listed in your portal with the bookings it covers. When payouts are made and how far after a trip starts is set out in your partner agreement.',
      '- We may hold a payout while a cancellation, complaint, chargeback or suspected fraud on that booking is being resolved, and will tell you why.',
      '- If a refund or chargeback is due after we have paid you, we may deduct it from your next payouts or ask you to repay it.',
      '- Until online payment is live, no money is collected or paid out through the site, and any payout shown in your portal is a test.',
    ] },
    { id: 'tax', h: 'Taxes and invoices', body: [
      'You are responsible for the taxes on your services, including VAT and tourism levies where they apply, and for showing prices that include them. Our commission may itself be subject to VAT or withholding tax in your country; your statements show it as its own line, and we will issue invoices for commission once our tax registration is confirmed.',
    ] },
    { id: 'disputes', h: 'Complaints, chargebacks and fraud', body: [
      '- Help us resolve any traveller complaint about your trip promptly, and keep records of what was provided.',
      '- If a traveller disputes a card payment, we will ask you for evidence. If the dispute is decided against the booking, the amount and any fee follow the same rules as a refund, and commission is adjusted in the same proportion.',
      '- Tell us straight away if you suspect a fraudulent booking. Never accept payment details or a payment outside the site.',
    ] },
    { id: 'offplatform', h: 'Bookings that move off the site', body: [
      'Bookings that start on East Africa Discover should be confirmed and paid on the site. If a traveller we referred books with you directly instead, you agree to report it in your portal within the period set in your agreement, and we invoice the commission. Failing to report referred bookings may lead to removal from the marketplace.',
    ] },
    { id: 'ranking', h: 'How trips are ranked', body: [
      'Commission never affects where your trips appear in search. If we offer paid placement in future, it will be optional and always labelled "Featured".',
    ] },
    { id: 'reviews', h: 'Reviews and Moments', body: [
      'Reviews come only from travellers with a completed booking, are checked by our team and are published whether good or bad. You can reply once, publicly, without contact details. You may not write, buy or ask for fake reviews, or offer anything in return for a good one, and you cannot have a genuine review removed.',
    ] },
    { id: 'data', h: 'Traveller data', body: [
      'Use travellers’ details only to plan and run their trip, keep them secure, and do not add them to marketing lists without their consent. Follow the data-protection law of the country you operate in.',
    ] },
    { id: 'responsibility', h: 'Responsibility and insurance', body: [
      'You operate your trips and are responsible for delivering them safely, legally and as described, including the vehicles, accommodation, guides and subcontractors you use.',
      '- Keep valid licences and liability insurance that covers the trips you list, for at least the amount required by law in the country you operate in, and show it to us on request.',
      '- You agree to cover losses we suffer because of claims arising from your trips, your breach of these terms or the law, except to the extent we caused them.',
      '- Nothing in these terms limits liability that the law does not allow to be limited.',
    ] },
    { id: 'content', h: 'Your content', body: [
      'You keep ownership of the descriptions, prices and photos you upload. You give us a non-exclusive, royalty-free licence to show them on East Africa Discover, in search results and in our newsletters and social media to promote your listings, for as long as they are listed and for a reasonable time afterwards to remove them. You confirm you have the right to grant this.',
    ] },
    { id: 'ending', h: 'Suspension and leaving', body: [
      'You can stop listing at any time; confirmed bookings must still be honoured. We may suspend or remove a partner for unsafe practice, false information, expired licences or insurance, mistreatment of wildlife or people, or repeated cancellations, and we will tell you why.',
    ] },
    { id: 'changes', h: 'Changes and governing law', body: [
      'We will give you at least 30 days’ notice of any change to these terms or to your commission rate, unless the law requires a change sooner. Changes never apply to bookings already made. If you do not accept a change, you can stop listing before it takes effect.',
      partnerLawClause(),
    ] },
    { id: 'status', h: 'Status of these terms', body: [
      'These terms describe how the marketplace works today and are complete for applying, verification and listing. A lawyer will review them, together with your individual partner agreement (commission rate, payout schedule, reporting period), before online payment opens. You will be asked to accept the final version before taking any paid booking, and nothing is charged until then.',
    ] },
  ],
};

const houseRules: LegalDoc = {
  slug: 'house-rules', title: 'House rules', short: 'House rules',
  lede: 'The standards everyone on East Africa Discover agrees to: how we treat wildlife, communities and each other, and what we will and will not publish.',
  updated: LEGAL_UPDATED,
  sections: [
    { id: 'keep-it-here', h: 'Keep it on East Africa Discover', body: [
      'Every conversation, booking and payment between travellers and partners happens on East Africa Discover. It means there is always a record of what was agreed, travellers stay covered by our protection, and partners are paid safely.',
      '- Messages, enquiries, booking notes, listings and profiles cannot include phone numbers, email addresses, links or web addresses, social media handles, messaging apps or payment details. Our filter checks as you type and refuses them, including numbers written out in words.',
      '- Travellers and partners never see each other’s email address or phone number. Partners see a traveller’s first name; the lead traveller’s full name is shared only on a confirmed booking, where permits need it.',
      '- Asking someone to talk, book or pay somewhere else is not allowed.',
      '- If you are asked for contact details or to pay outside East Africa Discover, please tell us. We review blocked attempts and may suspend accounts that keep trying.',
    ] },
    { id: 'honest', h: 'Everything real, everything labelled', body: [
      '- No invented reviews, ratings, traveller numbers, stories or quotes.',
      '- Examples are labelled "Sample". A photo that is not from the trip’s partner is labelled "Illustrative photo".',
      '- Rules on entry, health and safety link to an official source, with the date we checked it.',
      '- Converted prices are always marked as approximate.',
    ] },
    { id: 'wildlife', h: 'Wildlife', body: [
      'We do not publish trips that include:',
      '- riding elephants or other wild animals, or walking with captive big cats;',
      '- holding, petting or taking selfies with wild animals, including at cub-petting facilities;',
      '- animal shows or performances;',
      '- feeding or baiting wildlife to attract it for viewing;',
      '- off-road driving where park rules forbid it, or crowding and chasing animals for a photograph.',
      'Primate treks must follow the rules set by the park authorities, including keeping your distance, limiting group size and time with the animals, and not trekking when you are unwell.',
    ] },
    { id: 'people', h: 'Communities and people', body: [
      '- Cultural visits must be arranged with the community and pay them fairly.',
      '- Always ask before photographing someone, and accept "no". Never photograph children without a parent’s permission.',
      '- Dress and behave respectfully in towns, villages and places of worship. Your guide can advise you.',
      '- Do not give sweets, money or gifts to children in passing. If you want to help, ask your partner about established community projects.',
    ] },
    { id: 'places', h: 'Places', body: [
      '- Take your litter home and avoid single-use plastic. Several countries in the region ban plastic carrier bags, so check your country guide before you pack.',
      '- Do not take shells, coral, plants or anything else from parks, reefs or beaches.',
      '- Stay on marked trails and follow the instructions of rangers and guides.',
    ] },
    { id: 'moments', h: 'Moments and photos you share', body: [
      'Moments come only from travellers with a completed booking, or by personal invitation from our team. When you share one, you confirm that:',
      '- the photos are your own and you have the right to share them;',
      '- anyone clearly identifiable has agreed to appear;',
      '- they do not show anything that breaks the rules on this page.',
      'Every Moment is reviewed by a person before it appears. We may decline or remove any that break these rules.',
    ] },
    { id: 'respect', h: 'Respect', body: [
      'Treat partners, guides, travellers and our team with courtesy. We do not accept harassment, discrimination or abuse in messages, on trips or anywhere on the site.',
    ] },
    { id: 'report', h: 'Reporting a problem', body: [
      'If you see something that breaks these rules, a trip that does not match its description, or behaviour that worries you, tell us through the contact form. A person reads every report, and we will act on it.',
    ] },
  ],
};

export const legalDocs: LegalDoc[] = [terms, privacy, cookies, cancellation, partnerTerms, houseRules];
export const legalBySlug = (s: string) => legalDocs.find((d) => d.slug === s);
