import { ResourceBounds } from './types';

export const GAME_CONFIG = {
  paths: {
    nodes: 'data/nodes',
    strategies: 'data/strategies',
    shadows: 'data/shadows',
    understandings: 'data/understandings',
    playerProfile: 'data/player_profile.json'
  },
  resources: {
    bounds: {
      min: 0,
      max: 100,
      criticalThreshold: 20
    } as ResourceBounds,
    initialValue: 50
  },
  acts: {
    count: 5,
    nodesPerAct: {
      min: 6,
      max: 8
    }
  }
};
