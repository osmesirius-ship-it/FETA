---
name: stripe-connect-ops
description: Stripe Connect account setup, webhook endpoints configuration, production database setup, end-to-end payment flow testing, security/compliance testing, email service integration, error handling/logging, performance testing, and user acceptance testing for FETA's payment system. Use when preparing, validating, or launching Stripe Connect payments in the FETA repo.
---

# Stripe Connect Ops (FETA)

## Quick start

- Inspect current payment flow in `backend/controllers/paymentController.js`, routing in `backend/routes/payment.js`, and server setup in `backend/server.js`.
- Confirm Stripe keys and MongoDB connection settings in deployment environment (`STRIPE_SECRET_KEY`, `MONGODB_URI`).

## Workflow

### 1) Stripe Connect account setup

- Confirm account type (`express`) and capabilities (`card_payments`, `transfers`) align with product requirements.
- Prefer onboarding via Stripe Connect account links; if updating directly (as in current code), verify you are not collecting sensitive details that should be handled by Stripe-hosted flows.
- Validate platform fee math (currently 3%) and that transfer destination matches `barber.stripeAccountId`.
- Ensure required Stripe settings are configured in the dashboard:
  - Company and product settings
  - Payout schedule
  - Branding and support contact

### 2) Webhook endpoints configuration

- Add a dedicated webhook route that uses the raw request body and verifies signatures with `STRIPE_WEBHOOK_SECRET`.
- Subscribe to events that reflect your flow:
  - `payment_intent.succeeded` / `payment_intent.payment_failed`
  - `charge.refunded`
  - `transfer.created` / `transfer.failed`
  - `payout.paid` / `payout.failed`
- Update payment/payout status in the database based on webhook events, not only synchronous API responses.
- Use Stripe CLI to test webhooks before production cutover.

### 3) Production database setup

- Configure `MONGODB_URI` for production and verify TLS and authentication are enforced.
- Ensure indexes on payment-related models for queries by `barber`, `booking`, and `createdAt`.
- Validate backups/restore procedures and retention policies.
- Add basic data integrity checks for payment records (e.g., expected status transitions).

### 4) End-to-end payment flow testing

- Create a connected account, complete onboarding, and store `stripeAccountId`.
- Simulate a booking that reaches `completed`, then process payment via `/api/payment/process`.
- Confirm:
  - Payment intent created with correct amounts and fee
  - Transfer data sent to connected account
  - Webhook updates payment status
- Test failure paths: card decline, insufficient funds, transfer failure, and payout failure.

### 5) Security & compliance testing

- Store no raw bank account numbers; rely on Stripe-hosted onboarding and tokenized data.
- Verify HTTPS everywhere, key rotation procedures, and least-privilege access to Stripe keys.
- Ensure PII is encrypted at rest where applicable and not logged.
- Confirm PCI scope remains SAQ A/SAQ A-EP as intended based on integration style.

### 6) Email service integration

- Define transactional email provider (e.g., SES/SendGrid) and configure credentials.
- Add email hooks for:
  - Successful payment receipt
  - Payout requested / paid
  - Payment failure and remediation steps
- Confirm emails are idempotent and protected against replay from webhook retries.

### 7) Error handling & logging

- Add structured logging around Stripe API calls, webhook verification failures, and DB writes.
- Include correlation IDs (booking/payment IDs) in logs.
- Ensure errors return safe, actionable responses to clients without leaking secrets.

### 8) Performance testing

- Run load tests around `/api/payment/process`, earnings, and payout history.
- Validate database query performance with expected dataset size.
- Monitor webhook processing latency and retry handling.

### 9) User acceptance testing

- Define UAT scenarios with real business users:
  - New barber onboarding and first payout
  - Customer payment success and receipt
  - Refund or dispute handling (if applicable)
- Capture sign-off criteria and document any remediation items.

## Output expectations

- Produce a checklist or implementation plan with owners, env changes, and validation steps.
- Call out required secrets and dashboard settings explicitly.
- Provide a concise test matrix for success and failure cases.
