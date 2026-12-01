# Account auth + Wasender for OTP/notifications

Customer Accounts support: unique username + password, email, phone verified by WhatsApp OTP, and Google sign-in (included because Laravel Socialite keeps it cheap to ship). All OTP, alerts, and product notifications go through WasenderAPI (`POST /api/send-message` with Bearer session key) — not SMS OTP carriers and not the SMS Bridge (which is only for payment matching). Phone remains required for Vodafone Cash Recharge matching even when login used email/Google.
