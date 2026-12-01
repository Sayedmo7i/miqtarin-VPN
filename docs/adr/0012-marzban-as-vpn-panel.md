# Marzban on VPN Host; custom Admin stays Laravel

VPN Host runs **Marzban** as the tunnel control plane (users, traffic, expiry, concurrent limits, Connection Profile inbounds). Customers never use Marzban’s UI. MUQTAREN VPN Admin/API remains custom Laravel on the App Host and talks to Marzban’s API. Swapping later to another Panel or a fully custom provisioner is possible if we keep a thin `PanelGateway` interface in Laravel; 3X-UI was rejected for weaker first-class API fit to our Entitlement/queue model.
