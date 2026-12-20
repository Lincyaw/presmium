// The data and the colours every scene of this film shares. Every number on screen is read from
// `data/results.json`, which `data/derive.py` computes from Table 1 and Figure 3 of the paper.

import data from './data/results.json'

export const PAPER = {
  short: 'SpecGuardBench',
  title: 'SpecGuardBench: Can Coding Agents Construct Reliable Validation Harnesses from Natural Language Specifications?',
  zh: 'SpecGuardBench',
  authors: 'Anonymous submission · ICLR 2027',
  venue: 'ICLR 2027',
}

export const C = {
  spec: '#3a7bd5',        // specification
  detection: '#8d96a8',   // detection and other neutral chart marks
  faithful: '#2f9e6e',    // satisfying implementations and faithfulness
  falseAlarm: '#d1495b',  // violating implementation and false alarm
  missed: '#c99200',      // missed violation, witness scenario
}

export interface FailureRow {
  missed: number
  alternative: number
  rejectAll: number
  falseAlarmShare: number
  repaired: number
  persistent: number
  persistentMajority: boolean
}

export interface AgentRow extends FailureRow {
  id: string
  name: string
  harness: string
  model: string
  detection: number
  falseAlarm: number
  faithfulness: number
  edge: number
  cost: number
  gap: number
}

export const D = data as unknown as {
  agents: AgentRow[]
  summary: {
    tasks: number
    repos: number
    agents: number
    faithfulMin: number
    faithfulMax: number
    gapMin: number
    gapMax: number
    edgeMin: number
    edgeMax: number
    falseAlarmShareMin: number
    falseAlarmShareMax: number
    persistentMajorityCount: number
    persistentMajorityIds: string[]
    scenarioShareMax: [number, number]
  }
}
