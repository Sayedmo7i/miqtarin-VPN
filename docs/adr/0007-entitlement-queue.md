# Entitlements queue; one Active at a time

If a Customer Purchases while an Entitlement is Active, the new Entitlement is Queued and starts automatically only after the Active one ends by traffic exhaustion or validity expiry (whichever comes first). We do not stack remaining GB/days onto the current Active Entitlement. Connect and Export always use the Active Entitlement's Package Connection Profile; a Queued Package's settings apply only when it becomes Active.
