import { describe, it, expect, vi } from 'vitest'
import { exportMonsterToPDF } from '../src/utils/pdfExport'
import type { MonsterFormData } from '../src/types/monster-forms'

// Mock HTML2Canvas and jsPDF for testing
const mockCanvas = {
  width: 800,
  height: 1200,
  toDataURL: () => 'data:image/png;base64,mock-data',
  getContext: () => ({
    drawImage: () => {},
    fillRect: () => {}
  })
}

const mockPDF = {
  internal: {
    pageSize: {
      getWidth: () => 210,
      getHeight: () => 297
    }
  },
  addImage: () => {},
  addPage: () => {},
  save: vi.fn(),
  text: () => {},
  setFontSize: () => {},
  setTextColor: () => {},
  getTextWidth: () => 40
}

// Mock the modules
vi.mock('html2canvas', () => ({
  default: () => Promise.resolve(mockCanvas)
}))

vi.mock('jspdf', () => ({
  jsPDF: function() {
    return mockPDF
  }
}))

// Mock DOM methods that PDF export uses
Object.defineProperty(global, 'document', {
  value: {
    createElement: () => {
      const element = {
        style: {},
        innerHTML: '',
        scrollWidth: 800,
        scrollHeight: 1200,
        getContext: mockCanvas.getContext,
        toDataURL: mockCanvas.toDataURL,
        appendChild: () => {},
        removeChild: () => {}
      }
      return element
    },
    body: {
      appendChild: () => {},
      removeChild: () => {}
    }
  }
})

describe('PDF Export', () => {
  const sampleMonster: MonsterFormData = {
    id: 'test-monster',
    name: 'Test Monster',
    level: 3,
    ev: 15,
    role: 'Striker',
    organization: 'Elite',
    keywords: ['Humanoid', 'Warrior'],
    size: '1',
    speed: 6,
    stamina: 45,
    stability: 2,
    freeStrike: 4,
    withCaptain: '',
    characteristics: {
      might: 2,
      agility: 1,
      reason: -1,
      intuition: 0,
      presence: 1
    },
    immunities: {},
    weaknesses: { fire: 3 },
    movementTypes: ['climb'],
    items: [
      {
        name: 'Sword Strike',
        type: 'ability' as const,
        ability_type: 'Signature Ability',
        usage: 'Main action',
        distance: 'Melee 1',
        target: 'One creature',
        keywords: ['Weapon', 'Strike'],
        effects: [
          {
            roll: '2d10 + 2',
            tier1: '6 damage',
            tier2: '9 damage', 
            tier3: '12 damage'
          }
        ]
      },
      {
        name: 'Defensive Stance',
        type: 'feature' as const,
        effects: [
          {
            effect: 'The monster gains +2 to all defenses while not moving.'
          }
        ]
      }
    ],
    source: {
      book: 'Test Book',
      page: '123',
      license: 'Test License'
    }
  }

  it('should save a PDF named after the monster', async () => {
    await exportMonsterToPDF(sampleMonster)
    expect(mockPDF.save).toHaveBeenLastCalledWith('Test_Monster_stat_block.pdf')
  })

  it('should handle monsters with new data structure', async () => {
    const newFormatMonster: MonsterFormData = {
      ...sampleMonster,
      items: [
        {
          name: 'Power Attack',
          type: 'ability' as const,
          ability_type: 'Signature Ability',
          usage: 'Main action',
          distance: 'Melee 2', 
          target: 'One enemy',
          keywords: ['Weapon', 'Strike'],
          effects: [
            {
              roll: '2d10 + 3',
              tier1: '7 damage',
              tier2: '11 damage',
              tier3: '15 damage'
            },
            {
              cost: '2 Malice',
              effect: 'Target is pushed 1 square.'
            }
          ]
        }
      ]
    }

    await expect(exportMonsterToPDF(newFormatMonster)).resolves.toBeUndefined()
  })

  it('should handle monsters with legacy system structure', async () => {
    const legacyMonster: MonsterFormData = {
      ...sampleMonster,
      items: [
        {
          name: 'Legacy Attack',
          type: 'ability' as const,
          system: {
            type: 'main',
            category: 'signature',
            keywords: ['Weapon'],
            distance: {
              type: 'melee' as const,
              primary: 1
            },
            target: {
              type: 'creature',
              value: 1
            },
            power: {
              roll: {
                formula: '2d10 + 2',
                characteristics: ['might']
              },
              tiers: [
                { tier: 1, display: '5 damage' },
                { tier: 2, display: '8 damage' },
                { tier: 3, display: '11 damage' }
              ]
            }
          }
        }
      ]
    }

    await expect(exportMonsterToPDF(legacyMonster)).resolves.toBeUndefined()
  })
})