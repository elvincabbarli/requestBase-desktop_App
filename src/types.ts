export type ApiSchema = {
  $ref?: string;
  type?: string;
  format?: string;
  title?: string;
  description?: string;
  enum?: unknown[];
  default?: unknown;
  example?: unknown;
  nullable?: boolean;
  deprecated?: boolean;
  readOnly?: boolean;
  writeOnly?: boolean;
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  properties?: Record<string, ApiSchema>;
  allOf?: ApiSchema[];
  oneOf?: ApiSchema[];
  anyOf?: ApiSchema[];
  required?: string[];
  items?: ApiSchema;
  [key: string]: unknown;
};

export type ApiParameter = {
  name: string;
  in: "path" | "query" | "header" | "cookie" | "formData";
  required?: boolean;
  description?: string;
  schema?: ApiSchema;
  style?: string;
  explode?: boolean;
  allowReserved?: boolean;
};

export type ApiAuth = {
  name: string;
  type: string;
  scheme?: string;
  in?: string;
  parameterName?: string;
};
export type RequestAuth = {
  kind: "bearer" | "basic" | "apiKey";
  token: string;
  username: string;
  password: string;
};

export type Endpoint = {
  id: string;
  method: string;
  path: string;
  summary: string;
  tag: string;
  parameters: ApiParameter[];
  bodySchema?: ApiSchema;
  contentSchemas?: Record<string, ApiSchema>;
  bodyRequired: boolean;
  contentType?: string;
  contentTypes?: string[];
  authRequired: boolean;
  auth?: ApiAuth;
  bodyMode?: "json" | "urlencoded" | "multipart" | "text" | "raw" | "binary";
};

export type Environment = {
  id: string;
  name: string;
  baseUrl: string;
  specPath: string;
};

export type SavedRequest = {
  id: string;
  name: string;
  environmentId: string;
  endpoint: Endpoint;
  parameters: Record<string, string>;
  body: unknown;
  contentType?: string;
};

export type RequestRecord = {
  id: string;
  createdAt: string;
  environmentId: string;
  environmentName: string;
  baseUrl: string;
  endpoint: Endpoint;
  parameters: Record<string, string>;
  body: unknown;
  status: string;
  result: string;
  elapsed: string;
  authType?: string;
  contentType?: string;
};

export type RequestDraft = {
  environment: Environment;
  endpoint: Endpoint;
  parameters: Record<string, string>;
  body: unknown;
  contentType?: string;
};

export type ApiResponse = {
  status: string;
  result: string;
  elapsed: string;
};
