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
console.log(result.status, result.assets)
```

On an interrupted submission, reuse the saved request ID with the same body. After you receive a job ID, poll that job. On `429 queue_full`, respect `Retry-After` and wait for account capacity. On `review`, keep the original job ID for follow-up.

## API surface

| Operation | Endpoint |
| --- | --- |
| Model discovery | `GET /v1/catalog`, `GET /v1/models` |
| Parameters | `GET /v1/models/{id}/schema?operation=t2i` |
| Credits and pricing | `POST /v1/quotes`, `GET /v1/credits`, `GET /pricing.json?view=operations` |
| Generation and status | `POST /v1/generations`, `GET /v1/generations/{id}` |
| References and results | `POST /v1/uploads`, `GET /v1/assets/{id}/content` |
| Account queue and usage | `GET /v1/queue`, `GET /v1/usage/records`, `GET /v1/usage/records.csv` |

[OpenAI Images compatibility](https://veylgrain.com/docs/openai-images) provides image generation and multipart image editing for the documented model subset. The native API also covers video, media tools and structured job receipts.

## Source and related tools

The [SDK source](sdk/) is mirrored from the same code used for the website download. The [Python CLI](https://github.com/Veylgrain1/skill) and [MCP adapter](https://github.com/Veylgrain1/mcp) cover terminal and agent integrations.

[Usage and billing guide](https://veylgrain.com/docs/billing-and-usage) · [Errors](https://veylgrain.com/docs/errors) · [Support](https://veylgrain.com/support)
