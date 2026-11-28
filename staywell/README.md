# Staywell

Staywell is a mobile-first hotel booking PWA with a PHP/SQLite API. The public hotel catalogue is sample data; bookings, guest requests, approvals, and payment records are handled by the backend when served through PHP.

## Requirements

- PHP 8.1 or later with `pdo_sqlite`, `curl`, and `openssl` enabled
- SQLite support and a writable database directory outside the web root in production
- HTTPS for deployment; `http://localhost` is suitable for local development
- A Stripe account for hosted checkout and refunds
- A trusted HTTPS reverse proxy may set `STAYWELL_TRUST_PROXY=1` only if it overwrites `X-Forwarded-Proto` and `X-Forwarded-For`

The guest UI is plain JavaScript, HTML, and CSS to preserve the existing no-build setup. No React or Node runtime is required.

## Local PHP run (PowerShell)

From the project directory, Set environment variables for the current PowerShell process. The initial password is temporary and must be replaced with a unique password of at least 16 characters during the first sign-in. Do not commit credentials.

```powershell
$env:STAYWELL_DB_PATH = 'C:\Users\YOURNAME\staywell-private\staywell.sqlite'
$env:STAYWELL_ADMIN_EMAIL = 'bikundofelix13@gmail.com'
$securePassword = Read-Host 'Temporary administrator password' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try { $env:STAYWELL_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer) }
finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  $securePassword.Dispose()
}
$env:STAYWELL_PUBLIC_URL = 'http://127.0.0.1:8000'

php .\setup_admin.php
php -S 127.0.0.1:8000 -t .
```

Open `http://127.0.0.1:8000/HOME.html` for the guest app and `http://127.0.0.1:8000/ADMIN.html` for administrator sign-in. `setup_admin.php` is CLI-only, accepts a temporary password of at least 8 characters, and marks the account for a forced password change at first sign-in. It will not overwrite an existing account. Do not use the disclosed temporary password again after the required change.

If PHP is unavailable, opening `HOME.html` as a local file keeps the clearly marked browser-only demo working. Admin sign-in and live integrations require the PHP API; there is no default admin account or fake backend login.

## Stripe

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in the PHP host's secret manager/environment. Never put these values in HTML, JavaScript, or a public `.env` file. Set `STAYWELL_PUBLIC_URL` to the canonical HTTPS origin/base path.

Configure Stripe to send these events to `https://your-domain.example/api/stripe_webhook.php`:

- `checkout.session.completed`
- `checkout.session.expired`
- `checkout.session.async_payment_failed`
- `charge.refunded`
- `payment_intent.payment_failed`

Checkout and refunds use Stripe-hosted pages/API calls. Staywell never accepts or stores card numbers. The webhook verifies Stripe's signature and timestamp, deduplicates event IDs, and updates payment state. Use Stripe test-mode keys before enabling live charges.

## API overview

- `POST api/index.php?action=booking_create` — validates dates and guest input, calculates price from the server-side catalogue, and creates a pending approval.
- `POST api/index.php?action=service_request` — stores a food, housekeeping, accessibility, or other guest request against a booking access token.
- `POST api/index.php?action=booking_status` — returns status for a booking access token without putting the token in a URL.
- `POST api/index.php?action=payment_checkout` — creates or resumes a Stripe Checkout session only after admin approval.
- `GET api/index.php?action=admin_bookings`, `admin_requests`, `finance`, `admin_inventory`, and `admin_feedback` — administrator-only operational data.
- `POST api/index.php?action=booking_decision`, `request_decision`, `payment_refund`, `inventory_item_create`, `inventory_item_update`, and `procurement_order_*` — audited admin actions.
- `GET api/index.php?action=hotel_reviews&hotel_id=...` and `POST api/index.php?action=review_create` — public reviews and verified reviews from paid, completed stays.
- `POST api/index.php?action=product_feedback` and `POST api/index.php?action=feedback_status` — guest/manager feedback intake and the admin improvement backlog.

All JSON mutations require a same-origin session CSRF token. Admin sessions use HttpOnly, SameSite cookies, password hashing, login throttling, and an idle timeout. Payment and booking APIs return `Cache-Control: no-store`; the service worker deliberately does not cache `/api/` responses.

## Inventory, guest accounts, and feedback

The Procurement tab tracks stock counts, reorder levels, suppliers, purchase orders, and receipt of ordered stock. Receiving an order updates its status and on-hand count atomically in the shared SQLite database; the admin console refreshes every 30 seconds while the Procurement tab is open. This synchronizes Staywell's own records; it is not a real-time connection to a supplier, PMS, or channel manager. Select a provider and implement its authenticated API/webhook integration before claiming external inventory synchronization or live room availability.

The guest profile currently saves name and email on the current browser and uses them to prefill bookings; it is not a cross-device account. Reviews are stored server-side and can be submitted only for a paid, completed booking. Users and hotel managers can submit product feedback; the stakeholder type is self-selected, not identity-verified. Administrators triage feedback through submitted, planned, in-progress, and done statuses as a lightweight Agile feedback loop.

Stripe Checkout is the configured payment gateway integration. Payment methods such as cards or supported wallets must be enabled in the Stripe account; no card data is collected by Staywell. Add other gateways only after selecting the provider and configuring its server-side credentials and webhook verification.

For production, serve the site through an HTTPS PHP host, configure the database path outside the document root, keep PHP errors in server logs, and configure backups, retention, privacy notices, and operational monitoring before collecting real guest data.
