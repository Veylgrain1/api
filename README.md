# Veylgrain API and JavaScript SDK

Use one REST contract for image, video and media tools. This repository contains the official server-side JavaScript and TypeScript SDK. The live service publishes the current model schemas and price tables.

[Quickstart](https://veylgrain.com/docs/quickstart) · [API reference](https://veylgrain.com/docs/api-reference) · [中文 API 文档](https://veylgrain.com/zh/docs/api-reference) · [OpenAPI](https://veylgrain.com/openapi.json) · [API keys](https://veylgrain.com/console/api-keys)

## Your first quote

This request uses a public model and requires no key. The response includes `credits_per_job`, with the selected settings and billing unit.

```sh
curl --fail-with-body 'https://veylgrain.com/v1/quotes' \
  -H 'Content-Type: application/json' \
  -d '{"model":"openai-gpt-image-2","operation":"t2i","parameters":{"size":"1K","aspect_ratio":"3:4","quality":"low"}}'
```

## Use the JS/TS SDK

Install with Node.js 22 or later. The package ships ESM and TypeScript declarations.

```sh
npm install https://veylgrain.com/info/veylgrain-sdk.tgz
```

```js
import { Veylgrain } from 'veylgrain-sdk'

const api = new Veylgrain({ origin: 'https://veylgrain.com' })
const model = 'openai-gpt-image-2'
const operation = 't2i'
const parameters = { size: '1K', aspect_ratio: '3:4', quality: 'low' }
const quote = await api.quote(model, parameters, 1, undefined, operation)
console.log(quote.credits_per_job)
```

For private requests, supply `VEYLGRAIN_KEY` through your environment or a secret store. Once you approve the quoted spend, persist one request ID for the intended job, then submit using the same parameters.

```js
// requestId is the UUID saved by your app for this intended task.
const job = await api.create({
  model, operation, parameters,
  prompt: 'A cobalt glass vase on warm limestone.',
  max_credits: quote.credits_per_job,
}, requestId)
const result = await api.wait(job.id)
console.log(result.id, result.status, result.deadline_at, result.assets)
```

On an interrupted submission, reuse the saved request ID with the same body. After you receive a job ID, poll that job. On `429 queue_full`, respect `Retry-After` and wait for account capacity.

The server sets `deadline_at` when it accepts a task. Images have 10 minutes and videos, including video tools, have 15 minutes. Queueing, safety checks, generation and delivery share that window. Failed or timed-out tasks automatically return their reserved credits. Read `refunded_credits`, `net_credits` and `error_code` on the receipt.

`api.wait(id)` polls for up to 16 minutes by default. A shorter local wait can return a `queued` or `processing` task. Continue with `api.generation(id)` or `api.wait(id)` until the status is `succeeded` or `failed`. If no status arrived during the wait, the SDK reports `polling_timeout` with the original `task_id`.

## API surface

| Operation | Endpoint |
| --- | --- |
| Model discovery | `GET /v1/catalog`, `GET /v1/models` |
| Parameters | `GET /v1/models/{id}/schema?operation=t2i` |
| Credits and pricing | `POST /v1/quotes`, `GET /v1/credits`, `GET /pricing.json?view=operations` |
| Generation and status | `POST /v1/generations`, `GET /v1/generations/{id}` |
| Video-only submission | `POST /v1/videos/generations` accepts the same video request and returns HTTP 202 with a task ID. Use the same status endpoint. |
| References and results | `POST /v1/uploads`, `GET /v1/assets/{id}/content` |
| Account queue and usage | `GET /v1/queue`, `GET /v1/usage/records`, `GET /v1/usage/records.csv` |

[OpenAI Images compatibility](https://veylgrain.com/docs/openai-images) provides JSON generation and multipart image editing for the documented model subset. Both image endpoints wait up to 90 seconds by default. HTTP 504 with `generation_pending` means the task continues. Poll the URL in `Location` or use `error.task_id` to retrieve it. To request an immediate HTTP 202 task receipt, send `Prefer: respond-async`.

## Source and related tools

The [SDK source](sdk/) is mirrored from the same code used for the website download. The [Python CLI](https://github.com/Veylgrain1/skill) and [MCP adapter](https://github.com/Veylgrain1/mcp) cover terminal and agent integrations.

[Usage and billing guide](https://veylgrain.com/docs/billing-and-usage) · [Errors](https://veylgrain.com/docs/errors) · [Support](https://veylgrain.com/support)
