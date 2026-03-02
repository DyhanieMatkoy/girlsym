/**
 * SchemaValidator class for validating game data structures
 * 
 * Validates Requirements: 11.1, 11.2, 11.3
 */

import {
  Node,
  Strategy,
  Shadow,
  Understanding,
  GameState,
  PlayerProfile,
} from './types';

/**
 * SchemaValidator provides methods to validate game data against their types
 */
export class SchemaValidator {
  /**
   * Validate node data against schema
   * @param data Data to validate
   * @throws Error if validation fails
   */
  public static validateNode(data: unknown): asserts data is Node {
    if (typeof data !== 'object' || data === null) {
      throw new Error('Node data must be an object');
    }

    const node = data as Record<string, unknown>;

    // Check required fields
    if (typeof node.id !== 'string') {
      throw new Error('Node must have a string id');
    }
    if (typeof node.title !== 'string') {
      throw new Error('Node must have a string title');
    }
    if (typeof node.description !== 'string') {
      throw new Error('Node must have a string description');
    }
    if (typeof node.narrativeText !== 'string') {
      throw new Error('Node must have a string narrativeText');
    }
    if (!Array.isArray(node.choices)) {
      throw new Error('Node must have a choices array');
    }
    if (!Array.isArray(node.availabilityConditions)) {
      throw new Error('Node must have an availabilityConditions array');
    }
    if (!Array.isArray(node.validActs)) {
      throw new Error('Node must have a validActs array');
    }

    // Validate validActs contains numbers 1-5
    for (const act of node.validActs) {
      if (typeof act !== 'number' || act < 1 || act > 5) {
        throw new Error('validActs must contain numbers between 1 and 5');
      }
    }
  }

  /**
   * Validate strategy data against schema
   * @param data Data to validate
   * @throws Error if validation fails
   */
  public static validateStrategy(data: unknown): asserts data is Strategy {
    if (typeof data !== 'object' || data === null) {
      throw new Error('Strategy data must be an object');
    }

    const strategy = data as Record<string, unknown>;

    // Check required fields
    if (typeof strategy.id !== 'string') {
      throw new Error('Strategy must have a string id');
    }
    if (typeof strategy.name !== 'string') {
      throw new Error('Strategy must have a string name');
    }
    if (typeof strategy.description !== 'string') {
      throw new Error('Strategy must have a string description');
    }
    if (typeof strategy.thematicDescription !== 'string') {
      throw new Error('Strategy must have a string thematicDescription');
    }

    // Validate initialResources
    if (typeof strategy.initialResources !== 'object' || strategy.initialResources === null) {
      throw new Error('Strategy must have an initialResources object');
    }

    const resources = strategy.initialResources as Record<string, unknown>;
    const requiredResources = [
      'selfRelationship',
      'worldRelationship',
      'love',
      'freedom',
      'safety',
    ];

    for (const resource of requiredResources) {
      const value = resources[resource];
      if (typeof value !== 'number') {
        throw new Error(`Strategy initialResources.${resource} must be a number`);
      }
      if (value < 0 || value > 100) {
        throw new Error(`Strategy initialResources.${resource} must be between 0 and 100`);
      }
    }

    // Validate arrays
    if (!Array.isArray(strategy.uniqueNodes)) {
      throw new Error('Strategy must have a uniqueNodes array');
    }
    if (!Array.isArray(strategy.associatedShadows)) {
      throw new Error('Strategy must have an associatedShadows array');
    }
  }

  /**
   * Validate shadow data against schema
   * @param data Data to validate
   * @throws Error if validation fails
   */
  public static validateShadow(data: unknown): asserts data is Shadow {
    if (typeof data !== 'object' || data === null) {
      throw new Error('Shadow data must be an object');
    }

    const shadow = data as Record<string, unknown>;

    // Check required fields
    if (typeof shadow.id !== 'string') {
      throw new Error('Shadow must have a string id');
    }
    if (typeof shadow.name !== 'string') {
      throw new Error('Shadow must have a string name');
    }
    if (typeof shadow.description !== 'string') {
      throw new Error('Shadow must have a string description');
    }
    if (typeof shadow.strategyId !== 'string') {
      throw new Error('Shadow must have a string strategyId');
    }
    if (!Array.isArray(shadow.triggerConditions)) {
      throw new Error('Shadow must have a triggerConditions array');
    }
    if (!Array.isArray(shadow.effects)) {
      throw new Error('Shadow must have an effects array');
    }
  }

  /**
   * Validate understanding data against schema
   * @param data Data to validate
   * @throws Error if validation fails
   */
  public static validateUnderstanding(data: unknown): asserts data is Understanding {
    if (typeof data !== 'object' || data === null) {
      throw new Error('Understanding data must be an object');
    }

    const understanding = data as Record<string, unknown>;

    // Check required fields
    if (typeof understanding.id !== 'string') {
      throw new Error('Understanding must have a string id');
    }
    if (typeof understanding.name !== 'string') {
      throw new Error('Understanding must have a string name');
    }
    if (typeof understanding.description !== 'string') {
      throw new Error('Understanding must have a string description');
    }
    if (!Array.isArray(understanding.unlockConditions)) {
      throw new Error('Understanding must have an unlockConditions array');
    }
    if (!Array.isArray(understanding.effects)) {
      throw new Error('Understanding must have an effects array');
    }
  }

  /**
   * Validate game state data against schema
   * @param data Data to validate
   * @throws Error if validation fails
   */
  public static validateGameState(data: unknown): asserts data is GameState {
    if (typeof data !== 'object' || data === null) {
      throw new Error('GameState data must be an object');
    }

    const state = data as Record<string, unknown>;

    // Check required fields
    if (typeof state.runId !== 'string') {
      throw new Error('GameState must have a string runId');
    }
    if (typeof state.startTimestamp !== 'number') {
      throw new Error('GameState must have a number startTimestamp');
    }
    if (typeof state.selectedStrategy !== 'string') {
      throw new Error('GameState must have a string selectedStrategy');
    }
    if (typeof state.currentAct !== 'number') {
      throw new Error('GameState must have a number currentAct');
    }
    if (typeof state.currentNodeIndex !== 'number') {
      throw new Error('GameState must have a number currentNodeIndex');
    }
    if (!Array.isArray(state.completedNodes)) {
      throw new Error('GameState must have a completedNodes array');
    }
    
    // Validate resources
    if (typeof state.resources !== 'object' || state.resources === null) {
      throw new Error('GameState must have a resources object');
    }
    const resources = state.resources as Record<string, unknown>;
    const requiredResources = [
      'selfRelationship',
      'worldRelationship',
      'love',
      'freedom',
      'safety',
    ];
    for (const resource of requiredResources) {
      if (typeof resources[resource] !== 'number') {
        throw new Error(`GameState resources.${resource} must be a number`);
      }
    }

    if (!Array.isArray(state.activeShadows)) {
      throw new Error('GameState must have an activeShadows array');
    }
    if (!Array.isArray(state.unlockedUnderstandings)) {
      throw new Error('GameState must have an unlockedUnderstandings array');
    }
    if (!Array.isArray(state.choiceHistory)) {
      throw new Error('GameState must have a choiceHistory array');
    }
  }

  /**
   * Validate player profile data against schema
   * @param data Data to validate
   * @throws Error if validation fails
   */
  public static validatePlayerProfile(data: unknown): asserts data is PlayerProfile {
    if (typeof data !== 'object' || data === null) {
      throw new Error('PlayerProfile data must be an object');
    }

    const profile = data as Record<string, unknown>;

    // Check required fields
    if (typeof profile.playerId !== 'string') {
      throw new Error('PlayerProfile must have a string playerId');
    }
    if (!Array.isArray(profile.unlockedUnderstandings)) {
      throw new Error('PlayerProfile must have an unlockedUnderstandings array');
    }
    
    // Optional fields check
    if (profile.totalRuns !== undefined && typeof profile.totalRuns !== 'number') {
      throw new Error('PlayerProfile totalRuns must be a number');
    }
    if (profile.victories !== undefined && typeof profile.victories !== 'number') {
      throw new Error('PlayerProfile victories must be a number');
    }
    if (profile.defeats !== undefined && typeof profile.defeats !== 'number') {
      throw new Error('PlayerProfile defeats must be a number');
    }
  }
}
