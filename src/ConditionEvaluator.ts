/**
 * ConditionEvaluator - Evaluates conditions for node and choice availability
 * 
 * Validates: Requirements 3.3, 7.3, 8.3
 * 
 * This class evaluates various condition types to determine if nodes and choices
 * should be available to the player based on the current game state.
 */

import {
  Condition,
  ResourceCondition,
  ShadowCondition,
  UnderstandingCondition,
  HistoryCondition,
  GameState,
  Resources
} from './types';

export class ConditionEvaluator {
  /**
   * Evaluates a condition against the current game state
   * 
   * @param condition - The condition to evaluate
   * @param gameState - The current game state
   * @returns true if the condition is met, false otherwise
   */
  evaluateCondition(condition: Condition, gameState: GameState): boolean {
    switch (condition.type) {
      case 'resource':
        return this.evaluateResourceCondition(condition, gameState.resources);
      case 'shadow':
        return this.evaluateShadowCondition(condition, gameState);
      case 'understanding':
        return this.evaluateUnderstandingCondition(condition, gameState);
      case 'history':
        return this.evaluateHistoryCondition(condition, gameState);
      default: {
        // TypeScript exhaustiveness check
        const _exhaustive: never = condition;
        void _exhaustive;
        return false;
      }
    }
  }

  /**
   * Evaluates a resource condition
   * 
   * @param condition - The resource condition to evaluate
   * @param resources - The current resource values
   * @returns true if the resource condition is met
   */
  private evaluateResourceCondition(
    condition: ResourceCondition,
    resources: Resources
  ): boolean {
    const resourceValue = resources[condition.resource];
    const targetValue = condition.value;

    switch (condition.operator) {
      case 'gt':
        return resourceValue > targetValue;
      case 'lt':
        return resourceValue < targetValue;
      case 'gte':
        return resourceValue >= targetValue;
      case 'lte':
        return resourceValue <= targetValue;
      case 'eq':
        return resourceValue === targetValue;
      default: {
        // TypeScript exhaustiveness check
        const _exhaustive: never = condition.operator;
        void _exhaustive;
        return false;
      }
    }
  }

  /**
   * Evaluates a shadow condition
   * 
   * @param condition - The shadow condition to evaluate
   * @param gameState - The current game state
   * @returns true if the shadow condition is met
   */
  private evaluateShadowCondition(
    condition: ShadowCondition,
    gameState: GameState
  ): boolean {
    const shadowActive = gameState.activeShadows.some(
      shadow => shadow.id === condition.shadowId
    );

    return condition.active ? shadowActive : !shadowActive;
  }

  /**
   * Evaluates an understanding condition
   * 
   * @param condition - The understanding condition to evaluate
   * @param gameState - The current game state
   * @returns true if the understanding condition is met
   */
  private evaluateUnderstandingCondition(
    condition: UnderstandingCondition,
    gameState: GameState
  ): boolean {
    const understandingUnlocked = gameState.unlockedUnderstandings.includes(
      condition.understandingId
    );

    return condition.unlocked ? understandingUnlocked : !understandingUnlocked;
  }

  /**
   * Evaluates a history condition
   * 
   * @param condition - The history condition to evaluate
   * @param gameState - The current game state
   * @returns true if the history condition is met
   */
  private evaluateHistoryCondition(
    condition: HistoryCondition,
    gameState: GameState
  ): boolean {
    const choiceWasSelected = gameState.choiceHistory.some(
      record => record.choiceId === condition.choiceId
    );

    return condition.selected ? choiceWasSelected : !choiceWasSelected;
  }
}
