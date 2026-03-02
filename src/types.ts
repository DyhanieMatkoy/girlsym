/**
 * Core Type Definitions for Life Strategy Roguelike
 * 
 * This file contains all TypeScript interfaces and types for the game system.
 * Based on requirements: 1.1, 1.2, 2.1, 3.1, 4.1, 7.1, 8.1
 */

// ============================================================================
// Resource Types
// ============================================================================

/**
 * Five key life resources tracked throughout the game
 */
export interface Resources {
  selfRelationship: number;      // Отношения с собой
  worldRelationship: number;     // Отношения с окружающим миром
  love: number;                  // Любовь
  freedom: number;               // Свобода
  safety: number;                // Безопасность
}

/**
 * Bounds and thresholds for resource values
 */
export interface ResourceBounds {
  min: number;                   // Minimum value (typically 0)
  max: number;                   // Maximum value (typically 100)
  criticalThreshold: number;     // Below this is critical range
}

/**
 * A modification to apply to a resource
 */
export interface ResourceModification {
  resource: keyof Resources;
  delta: number;                 // Can be positive or negative
  reason: string;                // For UI feedback
}

// ============================================================================
// Strategy Types
// ============================================================================

export type StrategyId = string;

/**
 * A strategy-archetype that defines starting conditions and unique content
 */
export interface Strategy {
  id: StrategyId;
  name: string;
  description: string;
  
  // Initial resource values
  initialResources: Resources;
  
  // Unique nodes available only for this strategy
  uniqueNodes: NodeId[];
  
  // Shadow associations
  associatedShadows: ShadowId[];
  
  // Narrative flavor
  thematicDescription: string;
}

// ============================================================================
// Act Types
// ============================================================================

/**
 * Configuration for an act (one of five stages in a run)
 */
export interface Act {
  actNumber: number;             // 1-5
  nodePool: NodeId[];            // Available nodes for this act
  requiredNodeCount: number;     // 6-8 nodes per act
  thresholdCheck: ThresholdCheckConfig;
}

/**
 * Configuration for threshold checks between acts
 */
export interface ThresholdCheckConfig {
  criticalResourceCount: number; // 3 or more triggers defeat
  shadowAnalysisEnabled: boolean;
}

// ============================================================================
// Node and Choice Types
// ============================================================================

export type NodeId = string;
export type ChoiceId = string;

/**
 * An event node representing a life situation with choices
 */
export interface Node {
  id: NodeId;
  
  // Content
  title: string;
  description: string;
  narrativeText: string;
  
  // Choices available in this node
  choices: Choice[];
  
  // Conditions for this node to appear
  availabilityConditions: Condition[];
  
  // Strategy-specific flag
  strategyExclusive?: StrategyId;
  
  // Act placement
  validActs: number[];           // Which acts this node can appear in
}

/**
 * A choice within a node that the player can select
 */
export interface Choice {
  id: ChoiceId;
  text: string;
  
  // Resource modifications
  consequences: ResourceModification[];
  
  // Conditions for this choice to be available
  availabilityConditions: Condition[];
  
  // Narrative branches this choice unlocks
  unlocksNodes: NodeId[];
  
  // Understanding requirements
  requiresUnderstandings: UnderstandingId[];
}

// ============================================================================
// Condition Types
// ============================================================================

/**
 * Union type for all condition types
 */
export type Condition = 
  | ResourceCondition
  | ShadowCondition
  | UnderstandingCondition
  | HistoryCondition;

/**
 * Condition based on resource value
 */
export interface ResourceCondition {
  type: 'resource';
  resource: keyof Resources;
  operator: 'gt' | 'lt' | 'gte' | 'lte' | 'eq';
  value: number;
}

/**
 * Condition based on shadow activation
 */
export interface ShadowCondition {
  type: 'shadow';
  shadowId: ShadowId;
  active: boolean;
}

/**
 * Condition based on unlocked understanding
 */
export interface UnderstandingCondition {
  type: 'understanding';
  understandingId: UnderstandingId;
  unlocked: boolean;
}

/**
 * Condition based on choice history
 */
export interface HistoryCondition {
  type: 'history';
  choiceId: ChoiceId;
  selected: boolean;
}

// ============================================================================
// Shadow Types
// ============================================================================

export type ShadowId = string;

/**
 * A shadow effect triggered by resource imbalances
 */
export interface Shadow {
  id: ShadowId;
  name: string;
  description: string;
  
  // Trigger conditions
  triggerConditions: ImbalanceCondition[];
  
  // Effects when active
  effects: ShadowEffect[];
  
  // Associated strategy
  strategyId: StrategyId;
}

/**
 * Condition that detects resource imbalances
 */
export interface ImbalanceCondition {
  type: 'imbalance';
  highResources: (keyof Resources)[];  // Resources that are too high
  lowResources: (keyof Resources)[];   // Resources that are too low
  threshold: number;                   // Difference threshold
}

/**
 * Union type for all shadow effect types
 */
export type ShadowEffect =
  | ModifyChoiceConsequences
  | ModifyNodeAvailability
  | AddRiskToChoices;

/**
 * Shadow effect that modifies choice consequences
 */
export interface ModifyChoiceConsequences {
  type: 'modify_consequences';
  targetChoices: ChoiceId[] | 'all';
  additionalConsequences: ResourceModification[];
}

/**
 * Shadow effect that modifies node availability
 */
export interface ModifyNodeAvailability {
  type: 'modify_availability';
  affectedNodes: NodeId[];
  availabilityModifier: Condition;
}

/**
 * Shadow effect that adds risk to choices
 */
export interface AddRiskToChoices {
  type: 'add_risk';
  riskDescription: string;
  consequenceMultiplier: number;       // Amplifies negative consequences
}

// ============================================================================
// Understanding (Meta Progression) Types
// ============================================================================

export type UnderstandingId = string;

/**
 * An understanding that can be unlocked for meta progression
 */
export interface Understanding {
  id: UnderstandingId;
  name: string;
  description: string;
  
  // Unlock conditions
  unlockConditions: UnlockCondition[];
  
  // Effects on gameplay
  effects: UnderstandingEffect[];
}

/**
 * Condition for unlocking an understanding
 */
export interface UnlockCondition {
  type: 'victory' | 'specific_ending' | 'resource_threshold';
  details: Record<string, unknown>;    // Specific to condition type
}

/**
 * Union type for all understanding effect types
 */
export type UnderstandingEffect =
  | UnlockChoices
  | MitigateShadow
  | ExpandNodePool;

/**
 * Understanding effect that unlocks new choices
 */
export interface UnlockChoices {
  type: 'unlock_choices';
  choiceIds: ChoiceId[];
}

/**
 * Understanding effect that mitigates shadow effects
 */
export interface MitigateShadow {
  type: 'mitigate_shadow';
  shadowId: ShadowId;
  mitigationFactor: number;            // 0.0 to 1.0, reduces shadow effect strength
}

/**
 * Understanding effect that expands the node pool
 */
export interface ExpandNodePool {
  type: 'expand_pool';
  additionalNodes: NodeId[];
}

// ============================================================================
// Game State Types
// ============================================================================

/**
 * Record of a choice made during the run
 */
export interface ChoiceRecord {
  choiceId: ChoiceId;
  timestamp: number;
  resourcesBefore: Resources;
  resourcesAfter: Resources;
}

/**
 * Complete game state for a run
 */
export interface GameState {
  // Run identification
  runId: string;
  startTimestamp: number;
  
  // Strategy
  selectedStrategy: StrategyId;
  
  // Progress
  currentAct: number;                  // 1-5
  currentNodeIndex: number;
  completedNodes: NodeId[];
  
  // Resources
  resources: Resources;
  
  // Shadow effects
  activeShadows: Shadow[];
  
  // Meta progression
  unlockedUnderstandings: UnderstandingId[];
  
  // History for narrative context
  choiceHistory: ChoiceRecord[];
}

/**
 * Player profile for meta progression
 * Persists across runs
 */
export interface PlayerProfile {
  // Unique player identifier
  playerId: string;
  
  // Unlocked understandings from previous runs
  unlockedUnderstandings: UnderstandingId[];
  
  // Statistics (optional, for future use)
  totalRuns?: number;
  victories?: number;
  defeats?: number;
}
