# jylkat-bar.dk

Kilden til hjemmesiden for Jylkat Bar i Gudhjem (statisk side, erstattede Aida 13. nov 2026).

- `content/*.json` – alle tekster (dansk, engelsk, tysk, svensk), menukort, åbningstider, blog.
- `site/` – design (CSS, skrifttyper, script) og serverens `.htaccess`.
- `build.py` – bygger siden: `python3 build.py --pages` → `pages/` (Cloudflare Pages, fra december 2026). `python3 build.py` → `dist/` er den gamle udgave til one.com-webhotellet.
- Billederne ligger i `media/` (hentet fra one.com af GitHub-handlingen "Hent billeder" ud fra `media-liste.txt`). Nye billeder lægges direkte i `media/`.
- Formularerne (bordbestilling, kontakt, julefrokost) sendes til Postbud (`https://support.hotelklippen.dk/api/formular/jylkat/`), som laver samme mail som den gamle `send.php` og sender den fra info@jylkat-bar.dk til Zendesk (senere Postbud). Åbningstider og lukkede perioder tjekkes ud fra `/booking-regler.json`, som bygges fra `content/booking.json`.
- Cloudflare Pages: byggekommando `python3 build.py --pages`, mappe `pages`. Omdirigeringer og headers står i `cloudflare/_redirects` og `cloudflare/_headers` (i stedet for `.htaccess`).
- Udgivelse: et push til main bygges og lægges ud af Cloudflare Pages. (Før december 2026: filerne i `dist/` blev uploadet til one.com-webhotellet.)
- IndexNow (Bing, Yandex m.fl.): nøglefilen `ab490467baf278ac3eeb307c13c15f66.txt` ligger i roden. Efter en opdatering kan de ændrede adresser meldes med
  `https://api.indexnow.org/indexnow?url=<adresse>&key=ab490467baf278ac3eeb307c13c15f66` (eller en POST med listen af adresser).
- Cloudflare: Pages-projekt `jylkat-bar-dk` (https://jylkat-bar-dk.pages.dev, noindex) og zonen jylkat-bar.dk i Jannie@bybuch.com's Account. www sendes videre til jylkat-bar.dk (Redirect Rule, 301), og Cloudflare sender info@jylkat-bar.dk videre til info@hotelklippen.dk.
