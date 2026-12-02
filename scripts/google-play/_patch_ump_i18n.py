# One-shot: insert UMP privacy strings into locale dictionaries.
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "src" / "i18n" / "dictionaries"

PATCHES = {
	"de": {
		"umpPrivacyOptions": "Datenschutzoptionen (Werbung)",
		"umpAdsManagedHelp": "Die Einwilligung fuer Werbung bei Google Play wird ueber Google-Formulare (UMP) verwaltet. Analysen bleiben eine separate Wahl unten.",
		"umpAdmobIdMissing": "AdMob APPLICATION_ID ist noch nicht konfiguriert. UMP-Formulare laden nicht, bis der Eigentuemer sie hinzufuegt; Anzeigen nutzen den dokumentierten Fallback.",
	},
	"es": {
		"umpPrivacyOptions": "Opciones de privacidad (anuncios)",
		"umpAdsManagedHelp": "El consentimiento publicitario en Google Play se gestiona con los formularios de Google (UMP). La analitica sigue siendo una opcion aparte abajo.",
		"umpAdmobIdMissing": "Aun no esta configurado AdMob APPLICATION_ID. Los formularios UMP no cargaran hasta que el propietario lo anada; los anuncios usan el modo de reserva documentado.",
	},
	"fr": {
		"umpPrivacyOptions": "Options de confidentialite (annonces)",
		"umpAdsManagedHelp": "Le consentement publicitaire sur Google Play est gere via les formulaires Google (UMP). Les statistiques restent un choix separe ci-dessous.",
		"umpAdmobIdMissing": "AdMob APPLICATION_ID n est pas encore configure. Les formulaires UMP ne se chargeront pas tant que le proprietaire ne l aura pas ajoute; les annonces utilisent le repli documente.",
	},
	"pt-BR": {
		"umpPrivacyOptions": "Opcoes de privacidade (anuncios)",
		"umpAdsManagedHelp": "O consentimento de anuncios no Google Play e gerenciado pelos formularios do Google (UMP). A analise permanece uma escolha separada abaixo.",
		"umpAdmobIdMissing": "O AdMob APPLICATION_ID ainda nao esta configurado. Os formularios UMP nao carregam ate o proprietario adiciona-lo; os anuncios usam o fallback documentado.",
	},
	"it": {
		"umpPrivacyOptions": "Opzioni privacy (annunci)",
		"umpAdsManagedHelp": "Il consenso pubblicitario su Google Play e gestito con i moduli Google (UMP). Le analisi restano una scelta separata sotto.",
		"umpAdmobIdMissing": "AdMob APPLICATION_ID non e ancora configurato. I moduli UMP non si caricano finche il proprietario non lo aggiunge; gli annunci usano il fallback documentato.",
	},
	"pl": {
		"umpPrivacyOptions": "Opcje prywatnosci (reklamy)",
		"umpAdsManagedHelp": "Zgoda na reklamy w Google Play jest zarzadzana formularzami Google (UMP). Analityka pozostaje osobnym wyborem ponizej.",
		"umpAdmobIdMissing": "AdMob APPLICATION_ID nie jest jeszcze skonfigurowany. Formularze UMP nie zaladuja sie, dopoki wlasciciel go nie doda; reklamy uzywaja udokumentowanego trybu awaryjnego.",
	},
	"tr": {
		"umpPrivacyOptions": "Gizlilik secenekleri (reklamlar)",
		"umpAdsManagedHelp": "Google Playde reklam izni Google formuylariyla (UMP) yonetilir. Analitik asagida ayri bir secim olarak kalir.",
		"umpAdmobIdMissing": "AdMob APPLICATION_ID henuz yapilandirilmadi. UMP formlari sahip ekleyene kadar yuklenmez; reklamlar belgelenmis yedek modu kullanir.",
	},
	"id": {
		"umpPrivacyOptions": "Opsi privasi (iklan)",
		"umpAdsManagedHelp": "Persetujuan iklan di Google Play dikelola dengan formulir Google (UMP). Analitik tetap pilihan terpisah di bawah.",
		"umpAdmobIdMissing": "AdMob APPLICATION_ID belum dikonfigurasi. Formulir UMP tidak dimuat sampai pemilik menambahkannya; iklan memakai mode cadangan yang didokumentasikan.",
	},
}

MARKER = "'privacy.analyticsLabel'"

for locale, strings in PATCHES.items():
	path = ROOT / f"{locale}.ts"
	text = path.read_text(encoding="utf-8")
	if "privacy.umpPrivacyOptions" in text:
		print("skip", locale)
		continue
	block = (
		f"\t'privacy.umpPrivacyOptions': '{strings['umpPrivacyOptions']}',\n"
		f"\t'privacy.umpAdsManagedHelp':\n"
		f"\t\t'{strings['umpAdsManagedHelp']}',\n"
		f"\t'privacy.umpAdmobIdMissing':\n"
		f"\t\t'{strings['umpAdmobIdMissing']}',\n"
	)
	if MARKER not in text:
		raise SystemExit(f"marker missing in {locale}")
	text = text.replace(MARKER, block + MARKER, 1)
	path.write_text(text, encoding="utf-8")
	print("ok", locale)
