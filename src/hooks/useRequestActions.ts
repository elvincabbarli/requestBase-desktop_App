import { useRef } from "react";
import {
  encodeBasicCredentials,
  modeForContentType,
} from "../api/requestFormat";
import { initialBodyValue, validateEndpointInput } from "../openapi";
import type { RequestDraft, RequestRecord } from "../types";
import type { AppState } from "./useAppState";

export function useRequestActions(
  state: AppState,
  showNotice: (message: string) => void,
) {
  const requestVersion = useRef(0);
  const requestController = useRef<AbortController | null>(null);

  function cancelCurrentRequest() {
    requestVersion.current += 1;
    requestController.current?.abort();
    requestController.current = null;
  }

  function saveRecord(
    draft: RequestDraft,
    finalStatus: string,
    finalResult: string,
    finalElapsed: string,
  ) {
    const record: RequestRecord = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      environmentId: draft.environment.id,
      environmentName: draft.environment.name,
      baseUrl: draft.environment.baseUrl,
      endpoint: draft.endpoint,
      parameters: draft.parameters,
      body: draft.body,
      status: finalStatus,
      result: finalResult,
      elapsed: finalElapsed,
      contentType: draft.contentType,
    };
    state.setHistory((items) => [record, ...items].slice(0, 100));
  }

  async function sendRequest(override?: RequestDraft) {
    const draft: RequestDraft | undefined =
      override ??
      (state.activeEndpoint
        ? {
            environment: state.environment,
            endpoint: state.activeEndpoint,
            parameters: state.parameters,
            body: state.body,
            contentType: state.contentType,
          }
        : undefined);
    if (!draft) return;

    const selectedContentType = draft.contentType || draft.endpoint.contentType;
    const requestEndpoint = {
      ...draft.endpoint,
      bodySchema:
        draft.endpoint.contentSchemas?.[selectedContentType ?? ""] ??
        draft.endpoint.bodySchema,
      bodyMode: modeForContentType(
        selectedContentType,
        draft.endpoint.bodyMode,
      ),
    };
    const validationError = validateEndpointInput(
      requestEndpoint,
      draft.parameters,
      draft.body,
    );
    if (validationError) {
      showNotice(validationError);
      return;
    }

    const version = ++requestVersion.current;
    const controller = new AbortController();
    requestController.current = controller;
    const started = performance.now();
    state.setBusy(true);
    state.setStatus("Göndərilir…");
    state.setResult("");
    let finalStatus = "Sorğu alınmadı";
    let finalResult = "";
    let finalElapsed = "—";

    try {
      const values = draft.parameters;
      const path = draft.endpoint.path.replace(
        /\{([^}]+)\}/g,
        (_match, name: string) =>
          encodeURIComponent(values[`path:${name}`] ?? ""),
      );
      const normalizedBase = draft.environment.baseUrl.endsWith("/")
        ? draft.environment.baseUrl
        : `${draft.environment.baseUrl}/`;
      const url = new URL(path.replace(/^\//, ""), normalizedBase);
      for (const parameter of draft.endpoint.parameters) {
        const value = values[`${parameter.in}:${parameter.name}`];
        if (value && parameter.in === "query")
          url.searchParams.set(parameter.name, value);
      }

      const headers: Record<string, string> = { Accept: "application/json" };
      for (const parameter of draft.endpoint.parameters) {
        const value = values[`${parameter.in}:${parameter.name}`];
        if (value && parameter.in === "header") headers[parameter.name] = value;
      }
      const secret =
        state.tokens[draft.environment.id] ??
        (draft.environment.id === state.environment.id ? state.token : "");
      const auth = draft.endpoint.auth;
      if (secret) {
        if (auth?.type === "apiKey") {
          if (auth.in === "header")
            headers[auth.parameterName ?? auth.name] = secret;
          else if (auth.in === "query")
            url.searchParams.set(auth.parameterName ?? auth.name, secret);
          else
            showNotice(
              "Cookie API açarını bu mərhələdə əl ilə göndərmək olmur.",
            );
        } else if (
          auth?.type === "basic" ||
          (auth?.type === "http" && auth.scheme?.toLowerCase() === "basic")
        ) {
          headers.Authorization = `Basic ${encodeBasicCredentials(secret)}`;
        } else {
          headers.Authorization = secret.toLowerCase().startsWith("bearer ")
            ? secret
            : `Bearer ${secret}`;
        }
      }

      const requestContentType =
        draft.contentType || draft.endpoint.contentType;
      const bodyMode = modeForContentType(
        requestContentType,
        draft.endpoint.bodyMode,
      );
      const hasBody = Boolean(
        draft.endpoint.bodySchema ||
        draft.endpoint.bodyRequired ||
        requestContentType,
      );
      let requestBody: BodyInit | undefined;
      if (
        hasBody &&
        bodyMode === "multipart" &&
        draft.body &&
        typeof draft.body === "object"
      ) {
        const form = new FormData();
        for (const [key, value] of Object.entries(
          draft.body as Record<string, unknown>,
        )) {
          if (value === undefined || value === null || value === "") continue;
          form.append(
            key,
            value instanceof Blob
              ? value
              : typeof value === "string"
                ? value
                : JSON.stringify(value),
          );
        }
        requestBody = form;
      } else if (
        hasBody &&
        bodyMode === "urlencoded" &&
        draft.body &&
        typeof draft.body === "object"
      ) {
        const form = new URLSearchParams();
        for (const [key, value] of Object.entries(
          draft.body as Record<string, unknown>,
        )) {
          if (value !== undefined && value !== null)
            form.set(
              key,
              typeof value === "string" ? value : JSON.stringify(value),
            );
        }
        headers["Content-Type"] =
          requestContentType ?? "application/x-www-form-urlencoded";
        requestBody = form;
      } else if (hasBody && bodyMode === "text") {
        headers["Content-Type"] = requestContentType ?? "text/plain";
        requestBody =
          typeof draft.body === "string"
            ? draft.body
            : JSON.stringify(draft.body);
      } else if (hasBody && bodyMode === "binary") {
        headers["Content-Type"] =
          requestContentType ?? "application/octet-stream";
        requestBody =
          draft.body instanceof Blob
            ? draft.body
            : typeof draft.body === "string"
              ? draft.body
              : JSON.stringify(draft.body);
      } else if (hasBody) {
        if (bodyMode !== "multipart")
          headers["Content-Type"] = requestContentType ?? "application/json";
        requestBody = JSON.stringify(draft.body);
      }

      const response = await fetch(url.toString(), {
        method: draft.endpoint.method,
        headers,
        body: hasBody ? requestBody : undefined,
        signal: controller.signal,
      });
      if (requestVersion.current !== version) return;
      const raw = await response.text();
      let formatted = raw;
      try {
        formatted = JSON.stringify(JSON.parse(raw), null, 2);
      } catch {
        // Keep non-JSON responses as text.
      }
      if (requestVersion.current !== version) return;
      finalStatus = `${response.status} ${response.statusText || "OK"}`;
      finalResult = formatted || "(Boş cavab)";
      finalElapsed = `${Math.round(performance.now() - started)} ms`;
      state.setStatus(finalStatus);
      state.setResult(finalResult);
      state.setElapsed(finalElapsed);
    } catch (error) {
      if (requestVersion.current !== version) return;
      if (error instanceof DOMException && error.name === "AbortError") return;
      finalStatus = "Sorğu alınmadı";
      finalResult = `${error instanceof Error ? error.message : "Naməlum xəta"}\n\nBağlantı və ya mənşə xətasıdırsa, backend CORS icazələrini yoxla.`;
      finalElapsed = `${Math.round(performance.now() - started)} ms`;
      state.setStatus(finalStatus);
      state.setResult(finalResult);
      state.setElapsed(finalElapsed);
    } finally {
      if (requestVersion.current === version) {
        requestController.current = null;
        state.setBusy(false);
        saveRecord(draft, finalStatus, finalResult, finalElapsed);
      }
    }
  }

  function changeContentType(value: string) {
    state.setContentType(value);
    if (state.activeEndpoint) {
      state.setBody(
        initialBodyValue(
          state.activeEndpoint.contentSchemas?.[value] ??
            state.activeEndpoint.bodySchema,
        ),
      );
    }
  }

  return { sendRequest, cancelCurrentRequest, changeContentType };
}
