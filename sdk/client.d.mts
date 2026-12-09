export type Parameters = Record<string, unknown>
export type MediaType = 'image' | 'video'
export interface CatalogOperation {
  maxPrompt: number
  minPrompt: number
  acceptsPrompt: boolean
  promptRequired: boolean
  id: string
  key: string
  label: string
  model_id: string
  type: MediaType
  status: 'available' | 'unpriced' | 'unavailable'
  reason: string | null
  params: Model['params']
  unit: string | null
  credits: number | null
  usd: number | null
  [key: string]: unknown
}
export interface CatalogFamily {
  outputsPerJob?: number
  id: string
  name: string
  type: MediaType
  provider: string
  primary: string
  status: CatalogOperation['status']
  operations: CatalogOperation[]
  [key: string]: unknown
}
export interface Model {
  maxPrompt: number
  minPrompt?: number
  acceptsPrompt?: boolean
  promptRequired?: boolean
  outputsPerJob?: number
  id: string
  name: string
  type: MediaType
  provider: string
  credits: number
  unit: string
  params: Record<string, {type: string, [key: string]: unknown}>
  primary?: string
  operations: {id:string,key:string,label:string,inputModes:string[]}[]
  [key: string]: unknown
}
export interface Quote {
  outputsPerJob?: number
  unit:string
  unit_usd:number
  unit_credits:number
  model: string
  model_id:string
  operation:string
  profile_id:string
  parameters: Parameters
  quantity: number
  credits_per_job: number
  credits: number
  usd: number
  currency: string
}
export interface MediaUpload {
  id: string
  kind: MediaType | 'audio'
  bytes: number
  content_type: string
  created_at: string
  expires_at: string
  name: string
}
export interface MediaFile extends Omit<MediaUpload,'name'> {
  url: string
  download_url: string
}
export interface Generation {
  /** After 30 days only the receipt is available. */
  content_expired: boolean
  id: string
  task_id: string
  kind: MediaType
  created_at: string
  updated_at: string
  /** UTC deadline for the entire task, including queueing, screening and delivery. */
  deadline_at: string
  source: 'session' | 'api_key' | 'unknown'
  api_key_id: string | null
  price_quote: {unit:string,unit_usd:number,credits_per_job:number,usd:number} | null
  reserved_credits: number
  refunded_credits: number
  net_credits: number
  model: string
  model_id:string
  operation:string
  profile_id:string
  prompt: string
  parameters: Parameters
  credits: number
  status: 'queued' | 'processing' | 'succeeded' | 'failed'
  error_code: string | null
  error: string | null
  assets: MediaFile[]
}
export interface GenerationInput {
  model: string
  operation?:string
  prompt?: string
  parameters?: Parameters
  max_credits: number
}
export class VeylgrainError extends Error {
  readonly status: number
  readonly code: string
  readonly retryAfter: string | null
}
export class Veylgrain {
  constructor(options?: {origin?: string, apiKey?: string})
  readonly origin: string
  listCatalog(signal?: AbortSignal): Promise<{data: CatalogFamily[], summary: Record<string, number>}>
  catalogModel(id: string, signal?: AbortSignal, operation?: string): Promise<CatalogFamily | CatalogOperation>
  listModels(signal?: AbortSignal): Promise<{data: Model[]}>
  model(id: string, signal?: AbortSignal, operation?:string): Promise<Model>
  schema(id: string, signal?: AbortSignal, operation?:string): Promise<Record<string, unknown>>
  quote(model: string, parameters?: Parameters, quantity?: number, signal?: AbortSignal, operation?:string): Promise<Quote>
  credits(signal?: AbortSignal): Promise<{credits: number}>
  create(input: GenerationInput, idempotencyKey: string, signal?: AbortSignal): Promise<Generation>
  generation(id: string, signal?: AbortSignal): Promise<Generation>
  /** Poll for up to 16 minutes by default. A shorter wait can return a queued or processing task. */
  wait(id: string, options?: {timeoutMs?: number, intervalMs?: number, signal?: AbortSignal}): Promise<Generation>
  upload(path: string, signal?: AbortSignal): Promise<MediaUpload>
  uploadBlob(blob: Blob, filename: string, signal?: AbortSignal): Promise<MediaUpload>
  download(id: string, filename: string, signal?: AbortSignal): Promise<{id: string, path: string, bytes: number}>
}
export function apiOrigin(value: string): string
export function checkBudget(value: number): number
