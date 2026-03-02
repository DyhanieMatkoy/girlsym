# Implementation Plan: Life Strategy Roguelike

## Overview

This implementation plan breaks down the Life Strategy Roguelike game into discrete coding tasks. The game is a narrative roguelike where players navigate through 5 acts of life, managing 5 key resources, choosing life strategies, and dealing with shadow effects from resource imbalances. The implementation uses TypeScript with a data-driven architecture, property-based testing for correctness verification, and meta-progression through "Understandings".

## Tasks

- [x] 1. Project setup and infrastructure
  - Initialize TypeScript project with tsconfig.json
  - Set up package.json with dependencies: fast-check for property testing, jest for unit testing
  - Create directory structure: src/, tests/, data/
  - Configure build and test scripts
  - Set up linting (ESLint) and formatting (Prettier)
  - _Requirements: 11.1, 11.2_

- [x] 2. Define core type definitions and interfaces
  - [x] 2.1 Create types.ts with all TypeScript interfaces
    - Define Resources, ResourceBounds, ResourceModification interfaces
    - Define GameState, ChoiceRecord interfaces
    - Define Strategy, StrategyId types
    - Define Act, Node, NodeId, Choice, ChoiceId types
    - Define Condition types (ResourceCondition, ShadowCondition, UnderstandingCondition, HistoryCondition)
    - Define Shadow, ShadowId, ImbalanceCondition, ShadowEffect types
    - Define Understanding, UnderstandingId, UnlockCondition, UnderstandingEffect types
    - _Requirements: 1.1, 1.2, 2.1, 3.1, 4.1, 7.1, 8.1_

- [x] 3. Implement Resource Manager component
  - [x] 3.1 Create ResourceManager class
    - Implement constructor accepting initial Resources
    - Implement getResources() method returning current resource values
    - Implement applyModification(modification: ResourceModification) method
    - Implement clampResources() to enforce [0, 100] bounds
    - Implement isCritical(resource: keyof Resources) method checking if value ≤ 20
    - Implement countCriticalResources() method
    - Implement hasResourceAtZero() method
    - _Requirements: 1.2, 1.3, 1.4, 1.5_
  
  - [ ]* 3.2 Write property test for Resource Bounds Invariant
    - **Property 1: Resource Bounds Invariant**
    - **Validates: Requirements 1.2, 1.5**
  
  - [ ]* 3.3 Write property test for Choice Consequence Application
    - **Property 2: Choice Consequence Application**
    - **Validates: Requirements 1.3, 3.2**
  
  - [ ]* 3.4 Write property test for Critical Range Detection
    - **Property 3: Critical Range Detection**
    - **Validates: Requirements 1.4**
  
  - [ ]* 3.5 Write unit tests for ResourceManager edge cases
    - Test boundary values (0, 20, 100)
    - Test clamping behavior at bounds
    - Test empty modifications (delta = 0)
    - _Requirements: 1.2, 1.5_

- [x] 4. Implement Condition evaluation system
  - [x] 4.1 Create ConditionEvaluator class
    - Implement evaluateCondition(condition: Condition, gameState: GameState): boolean
    - Implement evaluateResourceCondition() with operators (gt, lt, gte, lte, eq)
    - Implement evaluateShadowCondition() checking active shadows
    - Implement evaluateUnderstandingCondition() checking unlocked understandings
    - Implement evaluateHistoryCondition() checking choice history
    - _Requirements: 3.3, 7.3, 8.3_
  
  - [ ]* 4.2 Write unit tests for ConditionEvaluator
    - Test each condition type with specific examples
    - Test compound conditions
    - Test edge cases (empty history, no shadows)
    - _Requirements: 3.3_

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Node System component
  - [x] 6.1 Create NodeSystem class
    - Implement getAvailableChoices(node: Node, gameState: GameState): Choice[]
    - Filter choices by availability conditions using ConditionEvaluator
    - Filter choices by understanding requirements
    - Ensure at least one choice is always available (emergency fallback)
    - Implement applyChoice(choice: Choice, gameState: GameState): void
    - Apply base consequences to ResourceManager
    - Record choice in history
    - Unlock narrative branches (mark nodes available)
    - Check immediate defeat condition (resource at zero)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.1_
  
  - [ ]* 6.2 Write property test for Node Choice Count
    - **Property 6: Node Choice Count**
    - **Validates: Requirements 3.1**
  
  - [ ]* 6.3 Write property test for Choice Availability Filtering
    - **Property 7: Choice Availability Filtering**
    - **Validates: Requirements 3.3**
  
  - [ ]* 6.4 Write property test for Story Branch Unlocking
    - **Property 8: Story Branch Unlocking**
    - **Validates: Requirements 3.4**
  
  - [ ]* 6.5 Write property test for Minimum Choice Availability
    - **Property 9: Minimum Choice Availability**
    - **Validates: Requirements 3.5**
  
  - [ ]* 6.6 Write unit tests for NodeSystem
    - Test single-choice nodes
    - Test choice unlocking specific nodes
    - Test emergency fallback when no choices available
    - _Requirements: 3.1, 3.5_

- [x] 7. Implement Strategy System component
  - [x] 7.1 Create StrategySystem class
    - Implement loadStrategies() to load strategy data
    - Implement getStrategy(id: StrategyId): Strategy
    - Implement applyStrategy(strategyId: StrategyId, gameState: GameState): void
    - Set initial resources from strategy configuration
    - Link unique nodes to game state
    - Link associated shadows to game state
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  
  - [ ]* 7.2 Write property test for Strategy Initial Resources
    - **Property 10: Strategy Initial Resources**
    - **Validates: Requirements 4.2**
  
  - [ ]* 7.3 Write property test for Strategy Content Association
    - **Property 11: Strategy Content Association**
    - **Validates: Requirements 4.3, 4.4**
  
  - [ ]* 7.4 Write property test for Strategy Immutability
    - **Property 12: Strategy Immutability**
    - **Validates: Requirements 4.5**
  
  - [ ]* 7.5 Write unit tests for StrategySystem
    - Test loading specific strategies
    - Test invalid strategy ID handling
    - _Requirements: 4.1, 4.2_

- [x] 8. Implement Shadow System component
  - [x] 8.1 Create ShadowSystem class
    - Implement analyzeResourceImbalances(resources: Resources): Imbalance[]
    - Calculate mean and standard deviation of resource values
    - Identify outliers (resources >1.5 std dev from mean)
    - Implement determineShadows(imbalances: Imbalance[], strategyId: StrategyId): Shadow[]
    - Match imbalances to shadow trigger conditions
    - Return applicable shadows for the strategy
    - Implement applyShadowEffects(shadow: Shadow, choice: Choice, gameState: GameState): void
    - Apply ModifyChoiceConsequences effects
    - Apply ModifyNodeAvailability effects
    - Apply AddRiskToChoices effects
    - _Requirements: 7.1, 7.2, 7.3, 9.3_
  
  - [ ]* 8.2 Write property test for Shadow Application on Imbalance
    - **Property 17: Shadow Application on Imbalance**
    - **Validates: Requirements 7.2, 9.3**
  
  - [ ]* 8.3 Write property test for Shadow Effect Modification
    - **Property 18: Shadow Effect Modification**
    - **Validates: Requirements 7.3**
  
  - [ ]* 8.4 Write property test for Extreme Value Shadow Risk
    - **Property 29: Extreme Value Shadow Risk**
    - **Validates: Requirements 12.4**
  
  - [ ]* 8.5 Write unit tests for ShadowSystem
    - Test imbalance detection with specific resource values
    - Test shadow matching with known trigger conditions
    - Test shadow effect application
    - _Requirements: 7.2, 7.3_

- [x] 9. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Implement Act Controller component
  - [x] 10.1 Create ActController class
    - Implement generateNodesForAct(actNumber: number, gameState: GameState): Node[]
    - Filter node pool by validActs (contains current act)
    - Filter by availabilityConditions using ConditionEvaluator
    - Filter by strategyExclusive (must match if specified)
    - Randomly select 6-8 nodes without repetition
    - Implement performThresholdCheck(gameState: GameState): ThresholdResult
    - Count critical resources (≤ 20)
    - Check defeat condition (3+ critical resources)
    - Analyze imbalances using ShadowSystem
    - Apply shadow effects
    - Advance to next act if not defeated
    - Implement advanceToNextAct(gameState: GameState): void
    - _Requirements: 2.1, 2.2, 2.3, 5.2, 5.3, 9.1, 9.2, 9.4, 9.5_
  
  - [ ]* 10.2 Write property test for Act Node Count
    - **Property 4: Act Node Count**
    - **Validates: Requirements 2.2**
  
  - [ ]* 10.3 Write property test for Threshold Check Sequence
    - **Property 5: Threshold Check Sequence**
    - **Validates: Requirements 2.3, 9.1, 9.2, 9.4**
  
  - [ ]* 10.4 Write property test for Critical Resource Defeat
    - **Property 14: Critical Resource Defeat**
    - **Validates: Requirements 5.2, 5.3**
  
  - [ ]* 10.5 Write property test for Act Progression After Threshold
    - **Property 24: Act Progression After Threshold**
    - **Validates: Requirements 9.5**
  
  - [ ]* 10.6 Write unit tests for ActController
    - Test act generation with minimum (6) and maximum (8) nodes
    - Test threshold check with specific critical counts
    - Test act advancement
    - _Requirements: 2.2, 2.3_

- [x] 11. Implement Meta Progression component
  - [x] 11.1 Create MetaProgressionSystem class
    - Implement loadUnderstandings() to load understanding data
    - Implement unlockUnderstandings(gameState: GameState, playerProfile: PlayerProfile): UnderstandingId[]
    - Check unlock conditions for each understanding
    - Add newly unlocked understandings to player profile
    - Return list of newly unlocked understandings
    - Implement applyUnderstandingEffects(understandingId: UnderstandingId, gameState: GameState): void
    - Apply UnlockChoices effects (make choices available)
    - Apply MitigateShadow effects (reduce shadow strength)
    - Apply ExpandNodePool effects (add nodes to pool)
    - Implement savePlayerProfile(profile: PlayerProfile): void
    - Implement loadPlayerProfile(): PlayerProfile
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_
  
  - [ ]* 11.2 Write property test for Understanding Persistence Round-Trip
    - **Property 19: Understanding Persistence Round-Trip**
    - **Validates: Requirements 8.2**
  
  - [ ]* 11.3 Write property test for Understanding Availability
    - **Property 20: Understanding Availability**
    - **Validates: Requirements 8.3**
  
  - [ ]* 11.4 Write property test for Understanding Choice Expansion
    - **Property 21: Understanding Choice Expansion**
    - **Validates: Requirements 8.4**
  
  - [ ]* 11.5 Write property test for Understanding Resource Restriction
    - **Property 22: Understanding Resource Restriction**
    - **Validates: Requirements 8.5**
  
  - [ ]* 11.6 Write property test for Understanding Shadow Mitigation
    - **Property 23: Understanding Shadow Mitigation**
    - **Validates: Requirements 8.6**
  
  - [ ]* 11.7 Write unit tests for MetaProgressionSystem
    - Test understanding unlock with specific conditions
    - Test profile save/load cycle
    - Test understanding effects application
    - _Requirements: 8.1, 8.2_

- [x] 12. Implement Game System (main coordinator)
  - [x] 12.1 Create GameSystem class
    - Implement startNewRun(strategyId: StrategyId, playerProfile: PlayerProfile): GameState
    - Generate unique run ID
    - Apply selected strategy
    - Initialize game state with Act 1
    - Apply understanding effects from player profile
    - Implement getCurrentNode(gameState: GameState): Node
    - Implement selectChoice(choiceId: ChoiceId, gameState: GameState): void
    - Apply choice through NodeSystem
    - Check defeat conditions (resource at zero)
    - Advance node index
    - Check if act is complete
    - Implement completeAct(gameState: GameState): void
    - Perform threshold check through ActController
    - Check defeat conditions (3+ critical resources)
    - Advance to next act or trigger victory
    - Implement checkVictoryConditions(gameState: GameState): boolean
    - Check if Act 5 is complete
    - Check if all resources > 0
    - Check if fewer than 3 resources are critical
    - Implement triggerVictory(gameState: GameState): void
    - Unlock understandings through MetaProgressionSystem
    - Implement triggerDefeat(gameState: GameState, reason: string): void
    - _Requirements: 5.1, 5.2, 6.1, 6.2, 6.3_
  
  - [ ]* 12.2 Write property test for Resource Zero Defeat
    - **Property 13: Resource Zero Defeat**
    - **Validates: Requirements 5.1**
  
  - [ ]* 12.3 Write property test for Victory Conditions
    - **Property 15: Victory Conditions**
    - **Validates: Requirements 6.2**
  
  - [ ]* 12.4 Write property test for Victory Understanding Unlock
    - **Property 16: Victory Understanding Unlock**
    - **Validates: Requirements 6.3, 8.1**
  
  - [x] 12.5 Write integration test for full run simulation
    - Start run → select strategy → play through all acts → victory/defeat
    - Verify state consistency at each step
    - _Requirements: 2.1, 5.1, 6.1_

- [x] 13. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. Implement Data Layer
  - [x] 14.1 Create DataLoader class
    - Implement loadNodes(directory: string): Map<NodeId, Node>
    - Load all JSON files from nodes directory
    - Parse and validate against Node schema
    - Return map of NodeId to Node
    - Implement loadStrategies(directory: string): Map<StrategyId, Strategy>
    - Load all JSON files from strategies directory
    - Parse and validate against Strategy schema
    - Return map of StrategyId to Strategy
    - Implement loadShadows(directory: string): Map<ShadowId, Shadow>
    - Load all JSON files from shadows directory
    - Parse and validate against Shadow schema
    - Return map of ShadowId to Shadow
    - Implement loadUnderstandings(directory: string): Map<UnderstandingId, Understanding>
    - Load all JSON files from understandings directory
    - Parse and validate against Understanding schema
    - Return map of UnderstandingId to Understanding
    - _Requirements: 11.1, 11.2_
  
  - [x] 14.2 Create SchemaValidator class
    - Implement validateNode(data: any): Node
    - Check required fields (id, title, description, choices, validActs)
    - Validate choices array structure
    - Validate conditions structure
    - Throw validation error if invalid
    - Implement validateStrategy(data: any): Strategy
    - Check required fields (id, name, initialResources)
    - Validate initialResources values in [0, 100]
    - Throw validation error if invalid
    - Implement validateShadow(data: any): Shadow
    - Check required fields (id, name, triggerConditions, effects)
    - Validate trigger conditions structure
    - Throw validation error if invalid
    - Implement validateUnderstanding(data: any): Understanding
    - Check required fields (id, name, unlockConditions, effects)
    - Validate unlock conditions structure
    - Throw validation error if invalid
    - _Requirements: 11.1, 11.2, 11.3_
  
  - [ ]* 14.3 Write property test for Data-Driven Node Loading
    - **Property 25: Data-Driven Node Loading**
    - **Validates: Requirements 11.1**
  
  - [ ]* 14.4 Write property test for Data-Driven Strategy Loading
    - **Property 26: Data-Driven Strategy Loading**
    - **Validates: Requirements 11.2**
  
  - [ ]* 14.5 Write property test for Unified Node Schema
    - **Property 27: Unified Node Schema**
    - **Validates: Requirements 11.3**
  
  - [ ]* 14.6 Write unit tests for DataLoader
    - Test loading valid data files
    - Test handling malformed JSON
    - Test handling missing required fields
    - Test handling invalid resource values
    - _Requirements: 11.1, 11.2_

- [x] 15. Implement Save System
  - [x] 15.1 Create SaveSystem class
    - Implement saveGameState(gameState: GameState, filePath: string): void
    - Serialize GameState to JSON
    - Write to file with error handling
    - Create backup of previous save
    - Implement loadGameState(filePath: string): GameState
    - Read file with error handling
    - Parse JSON and validate structure
    - Return GameState or throw error if corrupted
    - Implement savePlayerProfile(profile: PlayerProfile, filePath: string): void
    - Serialize PlayerProfile to JSON
    - Write to file with error handling
    - Implement loadPlayerProfile(filePath: string): PlayerProfile
    - Read file with error handling
    - Parse JSON and validate structure
    - Return PlayerProfile or create new if missing
    - _Requirements: 8.2_
  
  - [ ]* 15.2 Write integration test for save/load cycle
    - Create game state → save → load → verify equivalence
    - Test at various points in run progression
    - Test profile save/load cycle
    - _Requirements: 8.2_
  
  - [ ]* 15.3 Write unit tests for SaveSystem error handling
    - Test corrupted save data
    - Test missing save file
    - Test write failure scenarios
    - _Requirements: 8.2_

- [x] 16. Create initial game content data
  - [x] 16.1 Create 3 starter strategies
    - Create data/strategies/balanced.json (balanced initial resources)
    - Create data/strategies/freedom-seeker.json (high freedom, low safety)
    - Create data/strategies/stability-focused.json (high safety, low freedom)
    - Each strategy with unique nodes and associated shadows
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 12.1_
  
  - [x] 16.2 Create nodes for Act 1 (8-10 nodes)
    - Create data/nodes/act_1/ directory
    - Create 8-10 node JSON files with varied choices
    - Each node with 2-4 choices
    - Choices with mixed positive/negative consequences
    - Include strategy-exclusive nodes
    - _Requirements: 2.2, 3.1, 3.2, 10.1, 12.2, 12.3_
  
  - [x] 16.3 Create nodes for Act 2 (8-10 nodes)
    - Create data/nodes/act_2/ directory
    - Create 8-10 node JSON files building on Act 1 themes
    - Include nodes unlocked by Act 1 choices
    - Include conditional nodes based on resource thresholds
    - _Requirements: 2.2, 3.4, 10.1_
  
  - [x] 16.4 Create nodes for Acts 3-5 (8-10 nodes each)
    - Create data/nodes/act_3/, act_4/, act_5/ directories
    - Create 8-10 node JSON files for each act
    - Escalate narrative stakes and resource trade-offs
    - Include nodes with understanding requirements
    - _Requirements: 2.2, 3.4, 8.4, 10.1_
  
  - [x] 16.5 Create shadow definitions (5-7 shadows)
    - Create data/shadows/ directory
    - Create shadow JSON files for each strategy
    - Define trigger conditions based on resource imbalances
    - Define effects (modify consequences, add risks, modify availability)
    - _Requirements: 7.1, 7.2, 7.3, 12.4_
  
  - [x] 16.6 Create understanding definitions (5-8 understandings)
    - Create data/understandings/ directory
    - Create understanding JSON files
    - Define unlock conditions (victory, specific endings, resource thresholds)
    - Define effects (unlock choices, mitigate shadows, expand node pool)
    - _Requirements: 8.1, 8.4, 8.5, 8.6_
  
  - [ ]* 16.7 Write property test for Mixed Consequence Trade-offs
    - **Property 28: Mixed Consequence Trade-offs**
    - **Validates: Requirements 12.3**

- [x] 17. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 18. Implement UI Layer (basic CLI interface)
  - [x] 18.1 Create CLI class for game interaction
    - Implement displayNode(node: Node): void to show node content
    - Implement displayChoices(choices: Choice[]): void to show available choices
    - Implement promptChoiceSelection(): ChoiceId to get player input
    - Implement displayResources(resources: Resources): void to show current resources
    - Implement displayShadows(shadows: Shadow[]): void to show active shadows
    - Implement displayVictory(gameState: GameState, newUnderstandings: UnderstandingId[]): void
    - Implement displayDefeat(gameState: GameState, reason: string): void
    - _Requirements: 10.2_
  
  - [x] 18.2 Create main game loop
    - Implement main() function
    - Load player profile
    - Display strategy selection
    - Start new run with selected strategy
    - Loop through acts and nodes
    - Display current node and choices
    - Apply selected choice
    - Check victory/defeat conditions
    - Display final outcome
    - Save player profile with new understandings
    - _Requirements: 2.1, 4.1, 6.1_
  
  - [ ]* 18.3 Write property test for Critical Range Feedback
    - **Property 30: Critical Range Feedback**
    - **Validates: Requirements 13.3**

- [x] 19. Integration and wiring
  - [x] 19.1 Wire all components together in main application
    - Initialize DataLoader and load all game data
    - Initialize all system components (ResourceManager, NodeSystem, etc.)
    - Connect GameSystem to all subsystems
    - Connect CLI to GameSystem
    - Set up error handling and logging
    - _Requirements: 11.1, 11.2_
  
  - [ ]* 19.2 Create configuration file
    - Create config.json with game constants (RESOURCE_BOUNDS, etc.)
    - Create paths configuration for data directories
    - _Requirements: 1.2_
  
  - [ ]* 19.3 Write integration test for data loading pipeline
    - Load all data files → validate schemas → verify references
    - Ensure all node/strategy/shadow IDs are resolvable
    - _Requirements: 11.1, 11.2, 11.3_
  
  - [ ]* 19.4 Write integration test for meta progression flow
    - Complete run → unlock understandings → start new run → verify effects
    - _Requirements: 8.1, 8.2, 8.3_

- [x] 20. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties (30 total)
- Unit tests validate specific examples and edge cases
- All 30 correctness properties from the design document have corresponding property-based tests
- The implementation is data-driven, allowing content expansion without code changes
- TypeScript provides type safety for all game entities and state
