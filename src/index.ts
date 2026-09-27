/**
 * `dsh-web-search-aggregation`: registers the queue-backed
 * {@link AggregatedSearchProvider} with `ctx.web`.
 *
 * The `web-search-aggregation` settings section is derived from this
 * plugin's `Config` schema (dsh ≥ 0.1.7): its volatile fields are editable
 * live on the Plugins page, and a committed change is pushed into the
 * running config's volatile references — the provider re-reads them per
 * search, so an edit reaches the next request without a restart or
 * re-registration.
 *
 * A function plugin (NOT a default-export service): like the shipped search
 * providers, it registers INTO the web seam's search registry.
 *
 * @module dsh-web-search-aggregation
 */

import type { Context } from '@deepseek-ai/cordis'
import { credentialRef, isCredentialRefName } from '@deepseek-ai/dsh-credentials'
import type {} from '@deepseek-ai/dsh-web'
import { resolveConfig, snapshotsOf } from './config.ts'
import type { AggregatedPluginConfig } from './config.ts'
import { AggregatedSearchProvider, AGGREGATED_PROVIDER_ID } from './provider.ts'

export { Config, DEFAULT_QUEUE, resolveConfig, snapshotsOf } from './config.ts'
export type { AggregatedPluginConfig } from './config.ts'
export {
  DEFAULT_ATTEMPT_TIMEOUT_MS,
  DEFAULT_KEY_REF,
  MAX_ATTEMPT_TIMEOUT_MS,
  MIN_ATTEMPT_TIMEOUT_MS,
} from './config.ts'
export { formatApiKeys, keyRefLabel, maskApiKey, parseApiKeys } from './keys.ts'
export type {
  AggregatedSearchConfig,
  AttemptFailure,
  QueueEntry,
  SearchProviderKind,
} from './types.ts'
export type { ConfigInput } from './config.ts'
export {
  ADAPTERS,
  ANYSEARCH_DEFAULT_BASE_URL,
  BRAVE_DEFAULT_BASE_URL,
  BRAVE_DEFAULT_COUNT,
  BRAVE_MAX_COUNT,
  EXA_DEFAULT_BASE_URL,
  EXA_DEFAULT_NUM_RESULTS,
  EXA_MAX_NUM_RESULTS,
  FIRECRAWL_DEFAULT_BASE_URL,
  FIRECRAWL_DEFAULT_LIMIT,
  FIRECRAWL_MAX_LIMIT,
  JINA_DEFAULT_BASE_URL,
  JINA_MAX_NUM,
  SERPAPI_DEFAULT_BASE_URL,
  SERPAPI_MAX_NUM,
  SERPER_DEFAULT_BASE_URL,
  SERPER_MAX_NUM,
  SERPER_MIN_NUM,
  TAVILY_DEFAULT_BASE_URL,
  TAVILY_DEFAULT_MAX_RESULTS,
  TINYFISH_DEFAULT_BASE_URL,
  braveCount,
  braveURL,
  exaNumResults,
  firecrawlLimit,
  jinaNum,
  mapBraveResponse,
  mapBraveRow,
  mapExaResponse,
  mapExaRow,
  mapFirecrawlResponse,
  mapFirecrawlRow,
  mapJinaResponse,
  mapJinaRow,
  mapSerpApiResponse,
  mapSerpApiRow,
  serpapiNum,
  serpapiURL,
  mapSerperResponse,
  mapSerperRow,
  serperNum,
} from './adapters/index.ts'
export { AggregatedSearchProvider, AGGREGATED_PROVIDER_ID } from './provider.ts'
export type {
  AggregatedSearchProviderOptions,
  ProviderLogger,
} from './provider.ts'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'dsh-web-search-aggregation'

/**
 * The capability seams this plugin registers into. The settings section
 * needs no inject: the host's settings service derives it from the entry's
 * `Config` schema (its volatile fields) by entry id.
 */
export const inject = ['web', 'credentials']

/**
 * Settings namespace carrying this provider's configuration page: the
 * composition entry id, which is what the settings service keys the
 * derived section by.
 */
export const WEB_SEARCH_AGGREGATION_SETTINGS_NAMESPACE = 'web-search-aggregation'

/**
 * Register the aggregated search provider with `ctx.web`.
 *
 * @param ctx - plugin context supplying the web seam and the credentials domain.
 * @param config - the loader-resolved plugin config; its volatile fields are
 *   live references a settings commit updates in place.
 */
export function apply(ctx: Context, config: AggregatedPluginConfig): void {
  ctx.web.registerSearchProvider(new AggregatedSearchProvider({
    // Re-read AND re-normalize per call: `snapshotsOf` dereferences the
    // volatile references each time, so a queue committed from the settings
    // page between two searches serves the second one.
    config: () => resolveConfig(snapshotsOf(config)),
    resolveKey: async (ref) => {
      if (!isCredentialRefName(ref)) return undefined
      return (await ctx.credentials.resolve(credentialRef(ref)))?.value
    },
    logger: ctx.logger,
  }))
}
