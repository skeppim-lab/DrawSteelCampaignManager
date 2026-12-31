/** Browser persistence. The only file of this application that touches localStorage. */
import { CampaignError, createCampaign, createPlayerView, newId, parseCampaign, serializeCampaign } from '../../packages/data/index.js'

/** One entry per campaign: prefix + identifier. */
export const CAMPAIGN_PREFIX = 'drawsteel.campaign.'
export const ACTIVE_KEY = 'drawsteel.active-campaign'
export const PLAYER_KEY = 'drawsteel.player-screen'
export const MANUAL_MONSTERS_KEY = 'customMonsters'
/** The only campaign of release 3.0.0 and of the releases before it. */
const SINGLE_KEY = 'drawsteel.campaign'
const LEGACY_KEY = 'dsdir'

const FIXED_KEYS = Object.freeze([
  ACTIVE_KEY, PLAYER_KEY, SINGLE_KEY, LEGACY_KEY, MANUAL_MONSTERS_KEY, 'customMaliceFeatures', 'savedEncounters',
  'encounterAutosave', 'recentlyViewedMonsters', 'templateMonster', 'drawsteel-locale',
])

export const campaignKey = id => CAMPAIGN_PREFIX + id
const campaignIds = storage => Array.from({ length: storage.length }, (_, index) => storage.key(index))
  .filter(key => key.startsWith(CAMPAIGN_PREFIX)).map(key => key.slice(CAMPAIGN_PREFIX.length))

/** Throws CampaignError when the campaign cannot be read. */
export const readCampaign = (storage, id) => parseCampaign(storage.getItem(campaignKey(id)))
/** Exact stored text, for rescuing a campaign that cannot be read. */
export const rawCampaign = (storage, id) => storage.getItem(campaignKey(id))

/** Every stored campaign, latest first. `problem` holds the error code of the ones that cannot be opened. */
export function listCampaigns(storage) {
  return campaignIds(storage).map(id => {
    try {
      const { campaign } = readCampaign(storage, id)
      return { id, name: campaign.name, heroes: campaign.heroes.length, updatedAt: campaign.updatedAt, problem: null }
    } catch (error) {
      if (!(error instanceof CampaignError)) throw error
      return { id, name: '', heroes: 0, updatedAt: '', problem: error.code }
    }
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
}

export const saveCampaign = (storage, id, campaign) =>
  storage.setItem(campaignKey(id), serializeCampaign({ ...campaign, updatedAt: new Date().toISOString() }))
export const deleteCampaign = (storage, id) => storage.removeItem(campaignKey(id))
export const rememberActive = (storage, id) => storage.setItem(ACTIVE_KEY, id)
export const publishPlayerView = (storage, campaign) => storage.setItem(PLAYER_KEY, JSON.stringify(createPlayerView(campaign)))

/** Moves the single campaign of an earlier release into the library, as it was written. */
function adoptEarlierRelease(storage) {
  const single = storage.getItem(SINGLE_KEY)
  const earlier = single ?? (campaignIds(storage).length ? null : storage.getItem(LEGACY_KEY))
  if (earlier === null) return
  const id = newId('campaign')
  storage.setItem(campaignKey(id), earlier)
  rememberActive(storage, id)
  storage.removeItem(SINGLE_KEY)
}

/**
 * Returns the campaign to show: the last one used or, failing that, the latest readable one or a new one.
 * A campaign that cannot be read stays in the library untouched.
 */
export function openLibrary(storage) {
  adoptEarlierRelease(storage)
  const campaigns = listCampaigns(storage)
  const last = campaigns.find(item => item.id === storage.getItem(ACTIVE_KEY))
  const chosen = last && !last.problem ? last : campaigns.find(item => !item.problem)
  const problem = last?.problem && (last.problem === 'newer-version' ? 'newerData' : 'recovered')
  if (!chosen) return { id: newId('campaign'), campaign: createCampaign(), notice: problem || null }
  const { campaign, fromVersion } = readCampaign(storage, chosen.id)
  return { id: chosen.id, campaign, notice: problem || (fromVersion === 1 ? 'migrated' : null) }
}

/** Every key written by the suite. */
export function eraseAll(storage) {
  for (const key of [...campaignIds(storage).map(campaignKey), ...FIXED_KEYS]) storage.removeItem(key)
}
