import "./RequestBuilder.css";
import type { ApiParameter, ApiSchema, Endpoint } from "../types";
import { tr, useLanguage } from "../i18n";

type Props = {
  endpoint: Endpoint;
  parameters: Record<string, string>;
  body: unknown;
  contentType: string;
  token: string;
  showAuth: boolean;
  busy: boolean;
  onParameterChange: (key: string, value: string) => void;
  onBodyChange: (value: unknown) => void;
  onContentTypeChange: (value: string) => void;
  onTokenChange: (value: string) => void;
  onToggleAuth: () => void;
  onSend: () => void;
};

function Field({
  label,
  schema = {},
  value,
  required,
  onChange,
}: {
  label: string;
  schema?: ApiSchema;
  value: unknown;
  required?: boolean;
  onChange: (value: unknown) => void;
}) {
  const title = schema.description ? label + " — " + schema.description : label;
  if (schema.readOnly) return null;
  if ((schema.type === "object" || schema.properties) && schema.properties) {
    const objectValue =
      value && typeof value === "object"
        ? (value as Record<string, unknown>)
        : {};
    return (
      <fieldset className="schema-object">
        <legend>
          {label}
          {required ? " *" : ""}
        </legend>
        <div className="schema-children">
          {Object.entries(schema.properties).map(([key, child]) => (
            <Field
              key={key}
              label={key}
              schema={child}
              value={objectValue[key]}
              required={schema.required?.includes(key)}
              onChange={(next) => onChange({ ...objectValue, [key]: next })}
            />
          ))}
        </div>
      </fieldset>
    );
  }
  if (schema.enum?.length) {
    return (
      <label className="schema-field" title={title}>
        <span>
          {label}
          {required ? " *" : ""}
        </span>
        <select
          required={required}
          value={value == null ? "" : String(value)}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Seç...</option>
          {schema.enum.map((option) => (
            <option key={String(option)} value={String(option)}>
              {String(option)}
            </option>
          ))}
        </select>
        {schema.description && <small>{schema.description}</small>}
      </label>
    );
  }
  if (schema.type === "boolean") {
    return (
      <label className="schema-check">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>
          {label}
          {required ? " *" : ""}
        </span>
        {schema.description && <small>{schema.description}</small>}
      </label>
    );
  }
  if (schema.type === "array") {
    const text = Array.isArray(value) ? JSON.stringify(value, null, 2) : "[]";
    return (
      <label className="schema-field" title={title}>
        <span>
          {label}
          {required ? " *" : ""}
        </span>
        <textarea
          value={text}
          onChange={(event) => {
            try {
              onChange(JSON.parse(event.target.value));
            } catch {
            }
          }}
          placeholder='["dəyər"]'
          spellCheck={false}
        />
        {schema.description && <small>{schema.description}</small>}
      </label>
    );
  }
  if (schema.format === "binary") {
    return (
      <label className="schema-field" title={title}>
        <span>
          {label}
          {required ? " *" : ""}
        </span>
        <input
          type="file"
          required={required}
          onChange={(event) => onChange(event.target.files?.[0] ?? "")}
        />
        {schema.description && <small>{schema.description}</small>}
      </label>
    );
  }
  const type =
    schema.type === "integer" || schema.type === "number"
      ? "number"
      : schema.format === "date"
        ? "date"
        : schema.format === "date-time"
          ? "datetime-local"
          : schema.format === "time"
            ? "time"
            : schema.format === "email"
              ? "email"
              : schema.format === "uri" || schema.format === "url"
                ? "url"
                : schema.format === "password"
                  ? "password"
                  : "text";
  const inputValue = value == null ? "" : String(value);
  return (
    <label className="schema-field" title={title}>
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      <input
        type={type}
        required={required}
        value={inputValue}
        min={schema.minimum}
        max={schema.maximum}
        minLength={schema.minLength}
        maxLength={schema.maxLength}
        pattern={schema.pattern}
        placeholder={schema.format ? "Format: " + schema.format : ""}
        onChange={(event) =>
          onChange(
            type === "number" && event.target.value !== ""
              ? Number(event.target.value)
              : event.target.value,
          )
        }
      />
      {schema.description && <small>{schema.description}</small>}
    </label>
  );
}

function ParameterField({
  parameter,
  value,
  onChange,
  language,
}: {
  parameter: ApiParameter;
  value: string;
  onChange: (value: string) => void;
  language: "az" | "en";
}) {
  const schema = parameter.schema ?? { type: "string" };
  const label =
    parameter.name +
    " · " +
    parameter.in +
    (parameter.required ? " · " + tr(language, "məcburi") : "");
  if (schema.enum?.length)
    return (
      <label className="schema-field">
        <span>{label}</span>
        <select
          required={parameter.required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">{tr(language, "Seç...")}</option>
          {schema.enum.map((item) => (
            <option key={String(item)} value={String(item)}>
              {String(item)}
            </option>
          ))}
        </select>
        {parameter.description && <small>{parameter.description}</small>}
      </label>
    );
  return (
    <label className="schema-field">
      <span>{label}</span>
      <input
        type={
          schema.type === "integer" || schema.type === "number"
            ? "number"
            : "text"
        }
        required={parameter.required}
        min={schema.minimum}
        max={schema.maximum}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={schema.format ?? ""}
      />
      {parameter.description && <small>{parameter.description}</small>}
    </label>
  );
}

export function RequestBuilder({
  endpoint,
  parameters,
  body,
  contentType,
  token,
  showAuth,
  busy,
  onParameterChange,
  onBodyChange,
  onContentTypeChange,
  onTokenChange,
  onToggleAuth,
  onSend,
}: Props) {
  const { language } = useLanguage();
  const t = (text: string) => tr(language, text);
  const selectedContentType = contentType || endpoint.contentType || "";
  const requestSchema =
    endpoint.contentSchemas?.[selectedContentType] ?? endpoint.bodySchema;
  const bodyMode =
    selectedContentType === "application/x-www-form-urlencoded"
      ? "urlencoded"
      : selectedContentType === "multipart/form-data"
        ? "multipart"
        : selectedContentType.startsWith("text/")
          ? "text"
          : selectedContentType.includes("octet-stream") ||
              selectedContentType.startsWith("image/") ||
              selectedContentType.startsWith("audio/") ||
              selectedContentType.startsWith("video/") ||
              selectedContentType === "application/pdf"
            ? "binary"
            : endpoint.bodyMode;
  const hasBody = Boolean(
    endpoint.bodySchema || endpoint.bodyRequired || selectedContentType,
  );
  const authType =
    endpoint.auth?.type === "apiKey"
      ? "apiKey"
      : endpoint.auth?.type === "basic" ||
          endpoint.auth?.scheme?.toLowerCase() === "basic"
        ? "basic"
        : "bearer";
  const authLabel =
    authType === "apiKey"
      ? "API açarı"
      : authType === "basic"
        ? "Basic Auth — istifadəçi adı:parol"
        : "Bearer token";
  const authPlaceholder =
    authType === "apiKey"
      ? "API açarını daxil et"
      : authType === "basic"
        ? "istifadəçi adı:parol"
        : "Token daxil et";
  return (
    <section className="request-builder">
      <div className="request-endpoint">
        <span className={"request-method " + endpoint.method.toLowerCase()}>
          {endpoint.method}
        </span>
        <code>{endpoint.path}</code>
        <span className="request-summary">{endpoint.summary}</span>
        <button className="auth-toggle" onClick={onToggleAuth}>
          {t(
            token
              ? "Giriş məlumatı əlavə edilib"
              : endpoint.authRequired
                ? "Giriş tələb olunur"
                : "Giriş məlumatı",
          )}{" "}
          <span aria-hidden="true" />
        </button>
      </div>
      {showAuth && (
        <div className="auth-fields">
          <label>
            {t(authLabel)}
            {authType === "apiKey" && endpoint.auth?.parameterName
              ? ` · ${endpoint.auth.parameterName}`
              : ""}
            <input
              type="password"
              value={token}
              onChange={(event) => onTokenChange(event.target.value)}
              placeholder={t(authPlaceholder)}
            />
          </label>
          <small>
            {t("Token cihazda şifrəli saxlanır.")}
            {authType === "basic"
              ? " " +
                t(
                  "Basic girişində istifadəçi adı və parolu iki nöqtə ilə ayır.",
                )
              : ""}
            {authType === "apiKey"
              ? " " +
                t(
                  "Açar OpenAPI sənədində göstərilən başlıq və ya sorğu parametrinə əlavə olunacaq.",
                )
              : ""}
          </small>
        </div>
      )}
      <div className="request-fields">
        {endpoint.contentTypes && endpoint.contentTypes.length > 1 && (
          <label className="schema-field body-content-type">
            {t("Body məzmun növü")}
            <select
              value={selectedContentType}
              onChange={(event) => onContentTypeChange(event.target.value)}
            >
              {endpoint.contentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        )}
        {endpoint.parameters.length ? (
          <div className="parameter-grid">
            {endpoint.parameters
              .filter((parameter) => parameter.in !== "cookie")
              .map((parameter) => (
                <ParameterField
                  key={parameter.in + ":" + parameter.name}
                  parameter={parameter}
                  value={parameters[parameter.in + ":" + parameter.name] ?? ""}
                  onChange={(value) =>
                    onParameterChange(
                      parameter.in + ":" + parameter.name,
                      value,
                    )
                  }
                  language={language}
                />
              ))}
          </div>
        ) : (
          <p className="no-request-parameters">
            {t("Bu endpoint üçün əlavə parametr yoxdur.")}
          </p>
        )}
        {endpoint.parameters.some((parameter) => parameter.in === "cookie") && (
          <p className="cookie-note">
            {t("Cookie parametrlərini bu mərhələdə əl ilə göndərmək olmur.")}
          </p>
        )}
        {hasBody && requestSchema?.properties ? (
          <div className="body-schema-form">
            <p className="body-form-title">
              {t("Sorğu məlumatları")}{" "}
              {endpoint.bodyRequired
                ? "· " + t("məcburi")
                : "· " + t("istəyə bağlı")}
            </p>
            <div className="parameter-grid">
              {Object.entries(requestSchema.properties).map(([key, schema]) => (
                <Field
                  key={key}
                  label={key}
                  schema={schema}
                  value={
                    body && typeof body === "object"
                      ? (body as Record<string, unknown>)[key]
                      : undefined
                  }
                  required={requestSchema.required?.includes(key)}
                  onChange={(value) =>
                    onBodyChange({
                      ...(body && typeof body === "object"
                        ? (body as Record<string, unknown>)
                        : {}),
                      [key]: value,
                    })
                  }
                />
              ))}
            </div>
          </div>
        ) : hasBody && bodyMode === "binary" ? (
          <div className="body-schema-form">
            <p className="body-form-title">
              {t("Fayl body")}{" "}
              {endpoint.bodyRequired
                ? "· " + t("məcburi")
                : "· " + t("istəyə bağlı")}
            </p>
            <input
              type="file"
              onChange={(event) => onBodyChange(event.target.files?.[0] ?? "")}
            />
          </div>
        ) : hasBody ? (
          <div className="body-schema-form">
            <p className="body-form-title">
              {t(
                bodyMode === "text"
                  ? "Mətn sorğu məlumatları"
                  : "JSON sorğu məlumatları",
              )}{" "}
              {endpoint.bodyRequired
                ? "· " + t("məcburi")
                : "· " + t("istəyə bağlı")}
            </p>
            <p className="body-schema-help">
              {t(
                bodyMode === "text"
                  ? "Mətn body-ni daxil et."
                  : "OpenAPI sənədində bu body üçün sahələr ayrıca göstərilməyib. Backend-in tələb etdiyi sahələri JSON formatında daxil et.",
              )}
            </p>
            <label className="schema-field">
              {t(bodyMode === "text" ? "Mətn body" : "JSON body")}
              <textarea
                rows={8}
                placeholder={
                  bodyMode === "text" ? "" : '{\n  "name": "Company name"\n}'
                }
                value={
                  typeof body === "string"
                    ? body
                    : JSON.stringify(body, null, 2)
                }
                onChange={(event) => {
                  try {
                    onBodyChange(JSON.parse(event.target.value));
                  } catch {
                    onBodyChange(event.target.value);
                  }
                }}
                spellCheck={false}
              />
            </label>
          </div>
        ) : (
          <p className="no-request-parameters">
            {t("Bu sorğu body tələb etmir.")}
          </p>
        )}
      </div>
      <div className="request-actions">
        <span>{t("* işarəli sahələr məcburidir.")}</span>
        <button onClick={onSend} disabled={busy}>
          {t(busy ? "Göndərilir…" : "Sorğunu göndər")} <span>→</span>
        </button>
      </div>
    </section>
  );
}
