# Malefin (Familientest)

Geschlossener Test ohne KI. Zugang nur per Familiencode.

1. Supabase, SQL Editor: `db/schema.sql`, danach `db/update-1.sql` einmal ausfuehren.
2. Pro Familie `db/neue-familie.sql` ausfuehren und die Codes notieren.
3. Vercel: Repository importieren, Umgebungsvariablen `SUPABASE_URL` und `SUPABASE_SECRET_KEY` setzen, deployen.

Schluessel nie in dieses Repository schreiben.

KI: in Vercel zusaetzlich `ANTHROPIC_API_KEY` setzen und neu deployen. Ohne Schluessel bleiben die KI-Funktionen aus.

Konten fuer Eltern (E-Mail und Passwort): in Supabase `db/update-2.sql` ausfuehren. In Supabase unter Authentication eigenen SMTP-Server (noreply@malefin.de), Site URL https://www.malefin.de und Redirect URLs eintragen. Die Zugangsdaten gehoeren nur in Supabase, nie ins Repository.

Verwaltung (Sperren, Loeschen, Benachrichtigung): `db/update-3.sql` in Supabase ausfuehren. In Vercel diese Umgebungsvariablen setzen: `ADMIN_EMAILS`, `NOTIFY_TO` (jeweils die Betreiber-Adressen, kommagetrennt) und `SMTP_PASS` (Passwort von noreply@). Die Seite ist /admin.html (nicht verlinkt, nur fuer die Adressen aus ADMIN_EMAILS).
