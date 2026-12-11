# Malefin (Familientest)

Geschlossener Test ohne KI. Zugang nur per Familiencode.

1. Supabase, SQL Editor: `db/schema.sql`, danach `db/update-1.sql` einmal ausfuehren.
2. Pro Familie `db/neue-familie.sql` ausfuehren und die Codes notieren.
3. Vercel: Repository importieren, Umgebungsvariablen `SUPABASE_URL` und `SUPABASE_SECRET_KEY` setzen, deployen.

Schluessel nie in dieses Repository schreiben.

KI: in Vercel zusaetzlich `ANTHROPIC_API_KEY` setzen und neu deployen. Ohne Schluessel bleiben die KI-Funktionen aus.
