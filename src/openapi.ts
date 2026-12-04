import type { ApiParameter, ApiSchema, Endpoint } from "./types";

type RequestContent = Record<
  string,
  {
    schema?: ApiSchema;
    example?: unknown;
    examples?: Record<string, { value?: unknown }>;
  }
>;

type Operation = {
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  parameters?: OperationParameter[];
  requestBody?: { $ref?: string; required?: boolean; content?: RequestContent };
  consumes?: string[];
  security?: unknown[];
};
type OperationParameter =
  | (ApiParameter & { $ref?: string })
  | {
      name: string;
      in: "body";
      required?: boolean;
      description?: string;
      schema?: ApiSchema;
      $ref?: string;
    };
type PathItem = {
  parameters?: OperationParameter[];
  [method: string]: unknown;
};
export type ApiSpec = {
  openapi?: string;
  swagger?: string;
  security?: unknown[];
  definitions?: Record<string, ApiSchema>;
  parameters?: Record<string, OperationParameter>;
  securityDefinitions?: Record<
    string,
    { type: string; scheme?: string; name?: string; in?: string }
  >;
  consumes?: string[];
  paths?: Record<string, PathItem>;
  components?: {
    schemas?: Record<string, ApiSchema>;
    parameters?: Record<string, OperationParameter>;
    requestBodies?: Record<string, Operation["requestBody"]>;
    securitySchemes?: Record<
      string,
      { type: string; scheme?: string; in?: string; name?: string }
    >;
  };
};

const methods = ["get", "post", "put", "patch", "delete", "head", "options"];

function resolveSchema(
  schema: ApiSchema | undefined,
  spec: ApiSpec,
  seen = new Set<string>(),
): ApiSchema | undefined {
  if (!schema) return undefined;
  let resolved: ApiSchema = { ...schema };
  if (
    schema.$ref?.startsWith("#/components/schemas/") ||
    schema.$ref?.startsWith("#/definitions/")
  ) {
    const name = decodeRefName(schema.$ref);
    const source = schema.$ref.startsWith("#/definitions/")
      ? spec.definitions
      : spec.components?.schemas;
    if (!seen.has(name)) {
      const target = source?.[name];
      if (target) {
        const nextSeen = new Set(seen);
        nextSeen.add(name);
        const targetResolved = resolveSchema(target, spec, nextSeen);
        resolved = { ...(targetResolved ?? {}), ...schema };
        delete resolved.$ref;
      }
    }
  }
  if (resolved.allOf?.length) {
    const parts = resolved.allOf
      .map((part) => resolveSchema(part, spec, seen))
      .filter((part): part is ApiSchema => Boolean(part));
    const inheritedProperties = parts.reduce<Record<string, ApiSchema>>(
      (all, part) => ({ ...all, ...part.properties }),
      {},
    );
    resolved = {
      ...resolved,
      properties: { ...inheritedProperties, ...resolved.properties },
      required: [
        ...new Set([
          ...parts.flatMap((part) => part.required ?? []),
          ...(resolved.required ?? []),
        ]),
      ],
    };
    delete resolved.allOf;
  }
  if (!resolved.properties && resolved.oneOf?.length) {
    resolved = { ...resolveSchema(resolved.oneOf[0], spec, seen), ...resolved };
  }
  if (!resolved.properties && resolved.anyOf?.length) {
    resolved = { ...resolveSchema(resolved.anyOf[0], spec, seen), ...resolved };
  }
  if (resolved.properties) {
    resolved.properties = Object.fromEntries(
      Object.entries(resolved.properties).map(([key, value]) => [
        key,
        resolveSchema(value, spec, seen) ?? value,
      ]),
    );
  }
  if (resolved.items)
    resolved.items = resolveSchema(resolved.items, spec, seen);
  return resolved;
}

function resolveParameter(
  parameter: OperationParameter,
  spec: ApiSpec,
): OperationParameter {
  if (!parameter.$ref)
    return { ...parameter, schema: resolveSchema(parameter.schema, spec) };
  const name = decodeRefName(parameter.$ref);
  const resolved = spec.components?.parameters?.[name] ??
    spec.parameters?.[name] ?? {
      name,
      in: "query" as const,
      schema: { type: "string" },
    };
  return { ...resolved, schema: resolveSchema(resolved.schema, spec) };
}

function resolveRequestBody(
  body: Operation["requestBody"],
  spec: ApiSpec,
): Operation["requestBody"] {
  if (!body?.$ref) return body;
  const name = decodeRefName(body.$ref);
  return spec.components?.requestBodies?.[name] ?? undefined;
}

function decodeRefName(ref: string) {
  return decodeURIComponent(ref.split("/").pop() ?? "")
    .replace(/~1/g, "/")
    .replace(/~0/g, "~");
}

function selectRequestContent(
  content?: RequestContent,
  consumes: string[] = [],
) {
  if (content) {
    const map = content as RequestContent;
    const types = Object.keys(map);
    const selected =
      types.find(
        (type) => type === "application/json" || type.endsWith("+json"),
      ) ??
      types.find((type) => type === "application/x-www-form-urlencoded") ??
      types.find((type) => type === "multipart/form-data") ??
      types.find((type) => type.startsWith("text/")) ??
      types[0];
    if (selected) {
      const media = map[selected];
      const example =
        media?.example ??
        Object.values(media?.examples ?? {}).find(
          (item) => item.value !== undefined,
        )?.value;
      return { contentType: selected, schema: media?.schema, example };
    }
  }
  return consumes[0]
    ? { contentType: consumes[0], schema: undefined }
    : undefined;
}

export function parseOpenApi(spec: ApiSpec): Endpoint[] {
  const endpoints: Endpoint[] = [];
  for (const [path, pathItem] of Object.entries(spec.paths ?? {})) {
    for (const method of methods) {
      const operation = pathItem[method] as Operation | undefined;
      if (!operation || typeof operation !== "object") continue;
      const merged = new Map<string, ApiParameter>();
      let swaggerBody: ApiSchema | undefined;
      let swaggerBodyRequired = false;
      const formProperties: Record<string, ApiSchema> = {};
      const formRequired: string[] = [];
      for (const parameter of [
        ...(pathItem.parameters ?? []),
        ...(operation.parameters ?? []),
      ]) {
        if (parameter.in === "body") {
          swaggerBody = resolveSchema(parameter.schema, spec);
          swaggerBodyRequired = Boolean(parameter.required);
          continue;
        }
        if (parameter.in === "formData") {
          formProperties[parameter.name] = resolveSchema(
            parameter.schema,
            spec,
          ) ?? { type: "string" };
          if (parameter.required) formRequired.push(parameter.name);
          continue;
        }
        const value = resolveParameter(parameter, spec);
        if (value.in === "body") {
          swaggerBody = resolveSchema(value.schema, spec);
          swaggerBodyRequired = Boolean(value.required);
          continue;
        }
        merged.set(`${value.in}:${value.name}`, value);
      }
      const requestBody = resolveRequestBody(operation.requestBody, spec);
      const bodyContent = selectRequestContent(
        requestBody?.content,
        operation.consumes ?? spec.consumes ?? [],
      );
      const contentSchemas = Object.fromEntries(
        Object.entries(requestBody?.content ?? {}).flatMap(([type, media]) =>
          media.schema ? [[type, resolveSchema(media.schema, spec)!]] : [],
        ),
      );
      let requestSchema = bodyContent?.schema
        ? resolveSchema(bodyContent.schema, spec)
        : (swaggerBody ??
          (Object.keys(formProperties).length
            ? {
                type: "object",
                properties: formProperties,
                required: formRequired,
              }
            : undefined));
      if (bodyContent?.example !== undefined)
        requestSchema = {
          ...(requestSchema ?? {}),
          example: bodyContent.example,
        };
      const legacyConsumes = operation.consumes ?? spec.consumes ?? [];
      const legacyFormType = Object.keys(formProperties).length
        ? (legacyConsumes.find(
            (type) =>
              type === "multipart/form-data" ||
              type === "application/x-www-form-urlencoded",
          ) ??
          (Object.values(formProperties).some(
            (schema) => schema.format === "binary",
          )
            ? "multipart/form-data"
            : "application/x-www-form-urlencoded"))
        : undefined;
      const contentType = bodyContent?.contentType ?? legacyFormType;
      const contentTypes =
        requestBody || swaggerBody || Object.keys(formProperties).length
          ? [
              ...new Set([
                ...(requestBody?.content
                  ? Object.keys(requestBody.content)
                  : []),
                ...legacyConsumes,
                ...(legacyFormType ? [legacyFormType] : []),
              ]),
            ]
          : [];
      const id = operation.operationId || method.toUpperCase() + " " + path;
      const security = operation.security ?? spec.security ?? [];
      const securityName = Object.keys(
        (security.find(
          (entry) =>
            entry !== null &&
            typeof entry === "object" &&
            Object.keys(entry as object).length > 0,
        ) as Record<string, unknown> | undefined) ?? {},
      )[0];
      const securityScheme = securityName
        ? (spec.components?.securitySchemes?.[securityName] ??
          spec.securityDefinitions?.[securityName])
        : undefined;
      endpoints.push({
        id,
        method: method.toUpperCase(),
        path,
        summary: operation.summary || operation.description || id,
        tag: operation.tags?.[0] || "Digər",
        parameters: [...merged.values()],
        bodySchema: requestSchema,
        contentSchemas,
        bodyRequired: Boolean(
          requestBody?.required ??
          (swaggerBodyRequired || formRequired.length > 0),
        ),
        contentType,
        contentTypes,
        bodyMode:
          contentType === "application/x-www-form-urlencoded"
            ? "urlencoded"
            : contentType === "multipart/form-data"
              ? "multipart"
              : contentType?.startsWith("text/")
                ? "text"
                : contentType &&
                    (contentType.includes("octet-stream") ||
                      contentType.startsWith("image/") ||
                      contentType.startsWith("audio/") ||
                      contentType.startsWith("video/") ||
                      contentType === "application/pdf")
                  ? "binary"
                  : contentType
                    ? "json"
                    : undefined,
        authRequired: Boolean(securityName),
        auth:
          securityName && securityScheme
            ? {
                name: securityName,
                type: securityScheme.type,
                scheme: securityScheme.scheme,
                in: securityScheme.in,
                parameterName: securityScheme.name,
              }
            : undefined,
      });
    }
  }
  return endpoints;
}

export function initialParameterValues(
  endpoint: Endpoint,
): Record<string, string> {
  return Object.fromEntries(
    endpoint.parameters.map((parameter) => {
      const schema = parameter.schema;
      const value =
        schema?.example ?? schema?.default ?? schema?.enum?.[0] ?? "";
      return [
        `${parameter.in}:${parameter.name}`,
        value == null ? "" : String(value),
      ];
    }),
  );
}

export function initialBodyValue(schema?: ApiSchema): unknown {
  if (!schema) return {};
  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) return schema.default;
  if (schema.enum?.length) return schema.enum[0];
  if (schema.type === "object" || schema.properties) {
    return Object.fromEntries(
      Object.entries(schema.properties ?? {}).map(([key, child]) => [
        key,
        initialBodyValue(child),
      ]),
    );
  }
  if (schema.type === "array")
    return Array.from({ length: Math.min(schema.minItems ?? 0, 20) }, () =>
      schema.items ? initialBodyValue(schema.items) : "",
    );
  if (schema.type === "boolean") return false;
  if (schema.type === "integer" || schema.type === "number")
    return schema.minimum ?? "";
  return "";
}

export function validateEndpointInput(
  endpoint: Endpoint,
  values: Record<string, string>,
  body: unknown,
): string | undefined {
  for (const parameter of endpoint.parameters) {
    if (
      parameter.required &&
      !values[`${parameter.in}:${parameter.name}`]?.trim()
    ) {
      return `${parameter.in} parametrində “${parameter.name}” məcburidir.`;
    }
  }
  if (
    endpoint.bodyRequired &&
    (body == null ||
      body === "" ||
      (typeof body === "object" &&
        !(body instanceof Blob) &&
        !Array.isArray(body) &&
        Object.keys(body as object).length === 0))
  ) {
    return "Bu endpoint JSON body tələb edir.";
  }
  if (body === "" && endpoint.bodyRequired)
    return "Bu endpoint JSON body tələb edir.";
  if (
    typeof body === "string" &&
    endpoint.bodySchema?.type !== "string" &&
    endpoint.bodyMode !== "text" &&
    endpoint.bodyMode !== "binary"
  ) {
    try {
      JSON.parse(body);
    } catch {
      return "JSON body düzgün formatda deyil.";
    }
  }
  if (
    endpoint.bodySchema &&
    body &&
    typeof body === "object" &&
    !Array.isArray(body)
  ) {
    const missing = (
      schema: ApiSchema,
      value: Record<string, unknown>,
      prefix = "",
    ): string | undefined => {
      for (const key of schema.required ?? []) {
        if (schema.properties?.[key]?.readOnly) continue;
        if (
          value[key] === undefined ||
          value[key] === null ||
          value[key] === ""
        )
          return `${prefix}${key}`;
      }
      for (const [key, child] of Object.entries(schema.properties ?? {})) {
        if (
          child.type === "array" &&
          Array.isArray(value[key]) &&
          value[key].length < (child.minItems ?? 0)
        )
          return `${prefix}${key}`;
      }
      for (const [key, child] of Object.entries(schema.properties ?? {})) {
        const nested = value[key];
        if (
          child.type === "object" &&
          nested &&
          typeof nested === "object" &&
          !Array.isArray(nested)
        ) {
          const found = missing(
            child,
            nested as Record<string, unknown>,
            `${prefix}${key}.`,
          );
          if (found) return found;
        }
      }
      return undefined;
    };
    const field = missing(endpoint.bodySchema, body as Record<string, unknown>);
    if (field) return `Body-də “${field}” sahəsi məcburidir.`;
  }
  return undefined;
}
