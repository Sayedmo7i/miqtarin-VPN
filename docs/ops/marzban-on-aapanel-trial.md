# تجربة Marzban على نفس سيرفر aaPanel (تجربة فقط)

القرار المعماري الأصلي: **App Host** (Laravel/aaPanel) منفصل عن **VPN Host** (Marzban).  
لكن للتجربة السريعة على سيرفرك الحالي (Docker داخل aaPanel): **ينفع**.

**الدليل المفصّل والآمن (من غير لمس المواقع):**  
→ [`marzban-aapanel-safe-guide.md`](./marzban-aapanel-safe-guide.md)

ملخص سريع: مجلد `/opt/muqtaren-marzban` + لوحة على `127.0.0.1:18000` + Reality على `8443` (SNI `ea.com`) عبر `ensure-vless-reality-inbound.sh` + `XRAY_JSON` تحت `./data` عشان recreate ما يمسحش الـ inbound.

مراجع: `docs/ops/marzban-vpn-host.md` · `docs/ops/panel-gateway.md`
