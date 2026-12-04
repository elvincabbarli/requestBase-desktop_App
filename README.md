# RequestBase

**A desktop workspace for trying API endpoints from an OpenAPI document.**

RequestBase connects to a running backend, reads its OpenAPI JSON document, and loads the endpoints into a desktop app. It keeps endpoint testing, saved requests, environments, and response history together.

> RequestBase uses OpenAPI as its connection format. It complements tools such as Swagger UI: the backend still provides the API description, while RequestBase offers a reusable desktop workspace for testing it.

## Current features

- Load endpoints from OpenAPI 3 JSON and Swagger 2 JSON documents.
- Browse and filter endpoints by method, path, and group.
- Send `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, and `OPTIONS` requests.
- Fill path, query, and header parameters, plus request bodies described by the API schema.
- Work with JSON, URL-encoded form, multipart, text, and supported binary request bodies.
- Use Bearer tokens, HTTP Basic authentication, and API keys defined in the OpenAPI document. API keys in headers and query parameters are supported.
- Create separate backend environments, and save and reload request drafts.
- Review recent requests and compare a response with the previous response for the same endpoint and environment.
- Export or import environments and saved requests as a JSON workspace file.
- Choose GitHub Dark, Dracula, Nord, or One Dark themes, and switch between English and Azerbaijani.
- Use the Windows installer with the RequestBase app icon, Start Menu shortcut, and optional desktop shortcut.

## Connect a backend

The backend must be running and expose an OpenAPI or Swagger **JSON** document. In RequestBase, enter the backend's base address and the document path, then choose **Connect and load** (or **Refresh**).

Common document paths include:

| Backend or framework          | Common OpenAPI JSON path                        |
| ----------------------------- | ----------------------------------------------- |
| NestJS                        | `/api-json`                                     |
| Spring Boot with springdoc    | `/v3/api-docs`                                  |
| ASP.NET Core with Swashbuckle | `/swagger/v1/swagger.json`                      |
| FastAPI                       | `/openapi.json`                                 |
| Express                       | Depends on the OpenAPI middleware configuration |

For example, a Spring Boot backend running at `http://localhost:8080` may use:

```text
Backend address: http://localhost:8080
OpenAPI path:    /v3/api-docs
```

Paths vary by project configuration. If the document loads in a browser but RequestBase cannot fetch it, check that the backend allows the app's origin through its CORS settings.

### Basic workflow

1. Start the backend.
2. Connect RequestBase to the backend's OpenAPI JSON document.
3. Choose an endpoint from the list.
4. Fill required parameters, body fields, and authentication if needed.
5. Send the request and inspect the response and elapsed time.
6. Save useful request drafts or revisit them in the history.

## Authentication and local data

RequestBase reads supported authentication schemes from the API document. The token field accepts a Bearer token, an API key, or `username:password` for HTTP Basic authentication, depending on the scheme declared for the endpoint. API keys declared in cookies are not currently supported.

Workspace information, including environments, saved requests, history, theme, and language, is stored in the local app profile. Authentication secrets are stored separately through Electron's `safeStorage` encryption when it is available on the device. Secrets are not included when exporting a workspace. Workspace exports contain environments and saved requests, but not request history or credentials.

RequestBase does not currently provide cloud sync or team collaboration.

## Download for Windows

Open the project's **Releases** page on GitHub and download the latest `RequestBase-Setup-<version>.exe` asset. The installer is currently unsigned, so Windows may display a security or publisher warning. Only run an installer obtained from a source you trust.

The installer is built for 64-bit Windows. It offers an install wizard, installs for the current user by default, and can create Start Menu and desktop shortcuts.

## Run from source

### Requirements

- Node.js and npm.
- Windows is required to produce the configured Windows installer.

Install the project dependencies and build the app:

```bash
npm install
npm run build
```

To launch the built app:

```bash
npm start
```

### Run the development app

Open two PowerShell windows in the project directory.

In the first window, start Vite:

```powershell
npx vite --config vite.config.js --host 127.0.0.1 --port 4173 --strictPort
```

In the second window, launch Electron in development mode:

```powershell
$env:ROUTECRAFT_DEV = "1"
npx electron .
```

Keep both windows open while using the app. Stop each process with `Ctrl+C` when finished.

## Build the Windows installer

The project is configured to create a 64-bit NSIS installer. Run this command in PowerShell from the project directory:

```powershell
npm run dist:win
```

The installer is written to:

```text
release/RequestBase-Setup-0.1.0.exe
```

The filename's version changes when the version in `package.json` changes. The `release/` folder is ignored by Git; attach the generated installer to a GitHub Release instead of committing it to the source repository.

## Possible future directions

These are ideas only and are **not implemented features**:

- Share request collections with teammates or create a shared workspace.
- Add more export and interchange formats.
- Explore additional request automation.
- Consider additional authentication schemes.

## Project status and license

RequestBase is an early-stage project. Some OpenAPI schema shapes and content types may need further support. No `LICENSE` file is currently included; add a license before inviting outside contributions or presenting the source as open source.
