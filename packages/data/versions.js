/**
 * Single source of truth for data versions. See docs/data-versioning.md.
 * Schema versions are integers: bump only for a change that old readers cannot handle.
 */
export const CAMPAIGN_FORMAT = 'drawsteel-campaign'
export const CAMPAIGN_SCHEMA_VERSION = 4

export const CATALOG_FORMAT = 'drawsteel-bestiary'
export const CATALOG_SCHEMA_VERSION = 1
