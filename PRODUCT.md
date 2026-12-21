# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript + Vite, static build deployed to Vercel, repository on GitHub (GabrielVeneza). Same stack and deploy path as the owner's other demo projects (Barbearia Seu Zé, Alinho Ortodontia, Pizzaria Fornalha). No backend: bookings, pets and reminders persist in the browser's localStorage.

## Users

- **Pet tutors** (owners of dogs and cats) in the neighborhood who want to book a bath or grooming without calling. Mostly on a phone, often arriving from a WhatsApp or Instagram link. They care about their animal being treated gently and about knowing exactly when to bring it and when to pick it up.
- **The shop owner** (and the groomers) who run the day: who is coming, which animal, what size, what service, what each pet is like (allergies, temperament), and which tutors are due for a vaccine or a return visit.
- **Indirect audience:** small-business owners evaluating Gabriel Oliveira's portfolio. The site is a demonstration of what he can build for a pet shop.

## Product Purpose

Demonstration site for a fictional pet shop that does bath and grooming (banho e tosa) for dogs and cats. A tutor books by species and size, the booking reaches the shop's WhatsApp ready to send, each pet has a record, and the owner's panel shows the day and sends vaccine/return reminders by WhatsApp. Success: a business owner looking at the portfolio sees a complete, believable pet-shop product they would want for themselves.

## Positioning

Not a generic pet landing page: the booking and the price depend on what the animal actually is (dog or cat, size, coat), each pet keeps a record the shop actually uses, and the shop proactively calls tutors back (vaccine, next bath) through WhatsApp, the channel the neighborhood already uses.

## Operating Context

- Tutor flow: choose dog or cat, size (dogs: P, M, G, GG; cats as their own category), service, day and free time slot, then send the confirmation on WhatsApp.
- Owner flow: panel with the day's agenda by groomer, pet records (species, breed, size, tutor, notes such as allergies or temperament), vaccine and return dates, and one-tap WhatsApp reminder messages.
- Cats have their own handling (calmer time slots, separate care), so they are not just "small dogs".
- Language: Portuguese (pt-BR). Location: Rio de Janeiro.

## Capabilities and Constraints

- Name: **Bigode Banho e Tosa** (fictional), neighborhood **Vila Isabel, Rio de Janeiro** (fictional business, address marked as fictional).
- Scope of v1: public site + booking by species/size + pet record + vaccine/return reminders via WhatsApp + owner panel. All data in localStorage; the panel is reachable from the site footer, as in the barbearia demo.
- The site must state clearly that the business is fictional and made as a demonstration by Gabriel Oliveira, with a link to his portfolio.
- WhatsApp messages are generated as wa.me links with prefilled text; nothing is sent automatically.
- Undecided: exact service list and prices (to be written as plausible demo values, labeled as demo), groomer names.

## Brand Commitments

- Name: Bigode Banho e Tosa. No existing logo or visual identity.
- Author credit: Gabriel Oliveira (portfolio link in the footer).

## Evidence on Hand

- None: the business is fictional. No real reviews, ratings, customer counts, years in business, awards or certifications may be invented. Demo data (pets, tutors, bookings) must read as obviously example data inside the panel, never as testimonials on the public site.
- No photography supplied. Real photos, if used, must come from public banks with licenses respected and credited, and must not show other businesses' branding or present identifiable real people as staff.

## Product Principles

1. The animal comes first: every step asks what the tutor's pet actually needs (species, size, coat, temperament) instead of a generic menu.
2. WhatsApp is the channel: booking confirmations and reminders end as a ready-to-send WhatsApp message.
3. Honest demo: fictional business, clearly labeled; no invented social proof.
4. Phone first for the tutor, desk-and-phone for the owner: the panel must work on the counter's computer and on the owner's phone.

## Accessibility & Inclusion

WCAG 2.1 AA as baseline; respect `prefers-reduced-motion`; tap targets sized for one-handed phone use.
