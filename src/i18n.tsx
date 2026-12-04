import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "az" | "en";
const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem("routecraft.language") === "en" ? "en" : "az",
  );
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const value = useMemo(
    () => ({
      language,
      setLanguage: (next: Language) => {
        localStorage.setItem("routecraft.language", next);
        setLanguage(next);
      },
    }),
    [language],
  );
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("LanguageProvider tapılmadı.");
  return value;
}

const en: Record<string, string> = {
  "API sorğu aləti": "API request tool",
  "Lokal iş sahəsi": "Local workspace",
  "Backend qoşulub": "Backend connected",
  "Backend bağlantısı": "Backend connection",
  "OpenAPI sənədinin ünvanını daxil et.": "Enter the OpenAPI document URL.",
  YERLİ: "LOCAL",
  "Backend ünvanı": "Backend URL",
  "OpenAPI yolu": "OpenAPI path",
  "Yoxlanır…": "Checking…",
  Yenilə: "Refresh",
  "Qoşul və yüklə": "Connect and load",
  "Nümunə:": "Example:",
  "Nümunə ünvanlar:": "Example paths:",
  "Yol layihənin OpenAPI konfiqurasiyasından asılı olaraq fərqlənə bilər.":
    "The path may vary depending on the project's OpenAPI configuration.",
  "ENDPOINT-LƏR": "ENDPOINTS",
  "Axtar...": "Search...",
  "Axtarışa uyğun endpoint yoxdur.": "No matching endpoints.",
  "Qoşulduqdan sonra endpoint-lər burada görünəcək.":
    "Endpoints will appear here after connecting.",
  MÜHİT: "ENVIRONMENT",
  Mühit: "Environment",
  "+ Yeni": "+ New",
  Sil: "Delete",
  "Bu mühiti sil": "Delete this environment",
  "Yeni mühit": "New environment",
  "Mühit üçün ad yaz. Server ünvanını növbəti addımda daxil edə bilərsən.":
    "Name this environment. You can enter its server URL next.",
  "Mühitin adı": "Environment name",
  "Məsələn, Sınaq": "For example, Staging",
  "Ləğv et": "Cancel",
  Yarat: "Create",
  "Mühit silinsin?": "Delete environment?",
  "mühiti və ona aid saxlanmış sorğular silinəcək.":
    " and its saved requests will be deleted.",
  "OPENAPI İLƏ API ALƏTİ": "API TOOL WITH OPENAPI",
  "API sorğularını sına": "Test API requests",
  "Sorğunu saxla, yenidən göndər və cavabları müqayisə et.":
    "Save requests, run them again, and compare responses.",
  Qoşulub: "Connected",
  Qoşulmayıb: "Not connected",
  SORĞU: "REQUEST",
  "Endpoint-i yoxla": "Test endpoint",
  "Qrup:": "Group:",
  "Əvvəlcə yuxarıda OpenAPI sənədinə qoşul, sonra siyahıdan endpoint seç.":
    "Connect to an OpenAPI document above, then select an endpoint from the list.",
  "Giriş məlumatı əlavə edilib": "Credentials added",
  "Giriş tələb olunur": "Authentication required",
  "Giriş məlumatı": "Credentials",
  "Bearer token": "Bearer token",
  "Token daxil et": "Enter token",
  "Token cihazda şifrəli saxlanır.":
    "The token is stored encrypted on this device.",
  "Bu endpoint üçün əlavə parametr yoxdur.":
    "This endpoint has no additional parameters.",
  "Cookie parametrlərini bu mərhələdə əl ilə göndərmək olmur.":
    "Cookie parameters cannot be sent manually yet.",
  "Sorğu məlumatları": "Request data",
  "JSON sorğu məlumatları": "JSON request body",
  məcburi: "required",
  "istəyə bağlı": "optional",
  "OpenAPI sənədində bu body üçün sahələr ayrıca göstərilməyib. Backend-in tələb etdiyi sahələri JSON formatında daxil et.":
    "This body has no fields described in the OpenAPI document. Enter the fields required by the backend as JSON.",
  "JSON body": "JSON body",
  "Bu sorğu body tələb etmir.": "This request has no body.",
  "* işarəli sahələr məcburidir.": "Fields marked * are required.",
  "Göndərilir…": "Sending…",
  "Sorğunu göndər": "Send request",
  "Seç...": "Select...",
  "YADDA SAXLANILANLAR": "SAVED REQUESTS",
  Sorğularım: "My requests",
  "Sorğuya ad ver": "Name this request",
  "Sorğunun adı": "Request name",
  "Cari sorğunu saxla": "Save current request",
  "Sorğunu yadda saxlamaq üçün ad yazıb düyməyə bas.":
    "Enter a name and save the request.",
  "SON SORĞULAR": "RECENT REQUESTS",
  Tarixçə: "History",
  "Təkrar göndər": "Run again",
  "Göndərilən sorğular burada görünəcək.": "Sent requests will appear here.",
  NƏTİCƏ: "RESULT",
  Cavab: "Response",
  Gözləyir: "Ready",
  Kopyala: "Copy",
  "Müqayisəni bağla": "Close comparison",
  "Əvvəlki cavabla müqayisə et": "Compare with previous response",
  "Əvvəlki cavab": "Previous response",
  "Cari cavab": "Current response",
  "Backend-ə qoşulub endpoint seçdikdən sonra cavab burada görünəcək.":
    "The response will appear here after connecting to a backend and selecting an endpoint.",
  "Bu endpoint üçün hələ sorğu göndərilməyib.":
    "No request has been sent for this endpoint yet.",
  "Bu mühitdə endpoint seç və sorğunu göndər.":
    "Select an endpoint in this environment and send a request.",
  "Yeni mühit üçün OpenAPI sənədinə qoşul.":
    "Connect to an OpenAPI document for this environment.",
  "Endpoint seçib sorğunu göndər.": "Select an endpoint and send a request.",
  "OpenAPI sənədinə qoşulub endpoint seç.":
    "Connect to an OpenAPI document and select an endpoint.",
  "Yadda saxlanmış sorğu hazırdır. Göndərmək üçün düyməyə bas.":
    "Saved request is ready. Press the button to send it.",
  Görünüş: "Appearance",
  Tünd: "Dark",
  Açıq: "Light",
  Dil: "Language",
  "Azərbaycan dili": "Azerbaijani",
  "İngilis dili": "English",
  Tema: "Theme",
  "Başlanğıc səhifəsi": "Home page",
  "REQUESTBASE · API İŞ SAHƏSİ": "REQUESTBASE · API WORKSPACE",
  "Xoş gəlmisən": "Welcome",
  "Backend-ə qoşul, endpoint-ləri yoxla, sorğuları saxla və cavabları müqayisə et.":
    "Connect to a backend, explore endpoints, save requests, and compare responses.",
  "İş sahəsini aç": "Open workspace",
  QOŞULMALAR: "CONNECTIONS",
  Mühitlər: "Environments",
  endpoint: "endpoints",
  Aç: "Open",
  "Mühit əlavə etdikdən sonra burada görünəcək.":
    "Your environments will appear here.",
  "Saxladığın sorğular burada görünəcək.":
    "Your saved requests will appear here.",
  "SON FƏALİYYƏT": "RECENT ACTIVITY",
  "Son sorğular": "Recent requests",
  "Sorğu göndərəndən sonra son fəaliyyət burada görünəcək.":
    "Your recent activity will appear here after you send a request.",
  "Sorğu alınmadı": "Request failed",
  "Naməlum xəta": "Unknown error",
  "Backend ünvanı http:// və ya https:// ilə başlamalıdır.":
    "The backend URL must start with http:// or https://.",
  "Backend ünvanı düzgün deyil. Məsələn: http://localhost:3000":
    "The backend URL is invalid. Example: http://localhost:3000",
  "OpenAPI sənədi tapılmadı. Yol çox vaxt /api-json olur.":
    "OpenAPI document not found. The path is often /api-json.",
  "Bu ünvandan JSON sənədi gəlmədi. OpenAPI JSON ünvanını yoxla.":
    "No JSON document came from this URL. Check the OpenAPI JSON URL.",
  "OpenAPI sənədi açıldı, amma endpoint tapılmadı.":
    "The OpenAPI document loaded, but no endpoints were found.",
  "Backend cavab vermədi. Serverin işlədiyini və ünvanı yoxla.":
    "The backend did not respond. Check that the server is running and the URL is correct.",
  "Əvvəlcə endpoint seç.": "Select an endpoint first.",
  "Sorğu yadda saxlanıldı.": "Request saved.",
  "Mühit dəyişdirildi.": "Environment changed.",
  "Bu endpoint JSON body tələb edir.": "This endpoint requires a JSON body.",
  "API açarı": "API key",
  "Cookie API açarını bu mərhələdə əl ilə göndərmək olmur.":
    "Cookie API keys cannot be added manually yet.",
  "JSON body düzgün formatda deyil.": "The JSON body is not valid.",
  "Fayl body": "File body",
  "Mətn sorğu məlumatları": "Text request body",
  "Mətn body": "Text body",
  "Mətn body-ni daxil et.": "Enter the text body.",
  "Body məzmun növü": "Body content type",
  "Basic Auth — istifadəçi adı:parol": "Basic Auth — username:password",
  "API açarını daxil et": "Enter API key",
  "istifadəçi adı:parol": "username:password",
  "Basic girişində istifadəçi adı və parolu iki nöqtə ilə ayır.":
    "For Basic Auth, separate the username and password with a colon.",
  "Açar OpenAPI sənədində göstərilən başlıq və ya sorğu parametrinə əlavə olunacaq.":
    "The key will be sent in the header or query parameter specified by OpenAPI.",
  "Tarixçədə axtar...": "Search history...",
  "Nəticəyə görə süzgəc": "Filter by result",
  "Bütün nəticələr": "All results",
  Uğurlu: "Successful",
  Xətalı: "Failed",
  "Seçilənləri sil": "Delete selected",
  "Bu sorğunu seç": "Select this request",
  "Axtarışa uyğun sorğu yoxdur.": "No requests match this search.",
  "Fayla çıxar": "Export to file",
  "Fayldan yüklə": "Import from file",
  "Mühit və saxlanmış sorğular fayla çıxarıldı.":
    "Environments and saved requests were exported.",
  "Bu RequestBase köçürmə faylı deyil və ya versiyası dəstəklənmir.":
    "This is not a supported RequestBase export file.",
  "Faylda etibarlı mühit tapılmadı.":
    "No valid environments were found in the file.",
  "Köçürmə faylını oxumaq mümkün olmadı.": "Could not read the import file.",
  "İdxal edilmiş mühitdə endpoint-ləri yükləmək üçün qoşul.":
    "Connect to load endpoints in the imported environment.",
  "Giriş məlumatını şifrəli saxlamaq mümkün olmadı.":
    "Could not store credentials encrypted.",
};

export function tr(language: Language, text: string) {
  return language === "en" ? (en[text] ?? text) : text;
}
