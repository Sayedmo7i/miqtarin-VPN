# Split App Host (aaPanel) from VPN Host

Laravel Admin/API deploys on the existing aaPanel VPS (App Host). Connection Profiles and the VPN Panel run on a separate VPN Host so tunnel load, IP reputation, and Panel upgrades do not take down commerce. The API provisions/syncs Entitlements to the Panel over a private/admin API; Customers never hit the Panel UI.
