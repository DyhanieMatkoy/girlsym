# Design Document: Life Strategy Roguelike

## Overview

Life Strategy Roguelike — это повествовательная игра-рогалик, в которой игрок проходит через пять актов жизни персонажа, принимая решения, влияющие на пять ключевых ресурсов. Игра фокусируется на балансе жизненных приоритетов и последствиях перекосов в развитии личности.

### Core Gameplay Loop

1. Игрок выбирает стратегию-архетип, определяющую стартовые условия
2. Проходит через 5 актов, каждый содержит 6-8 событий-узлов
3. В каждом узле выбирает одно из 2-4 решений, влияющих на ресурсы
4. Между актами проходит пороговую проверку, оценивающую перекосы
5. Достигает победы, пройдя все акты, или терпит поражение при критических дисбалансах

### Key Design Principles

- **Data-Driven Content**: Все события, стратегии и выборы описаны в данных, что позволяет расширять контент без изменения кода
- **Meaningful Trade-offs**: Каждое решение требует компромисса между ресурсами, исключая доминирующие стратегии
- **Emergent Narrative**: История формируется через последовательность выборов игрока, а не предписанный сценарий
- **Risk Management**: Система теней создает риски от перекосов, но не блокирует контент напрямую
- **Meta Progression**: "Понимания" расширяют возможности между забегами, не нарушая баланс

## Architecture

### System Architecture

Игра построена на модульной архитектуре с четким разделением ответственности:

```mermaid
graph TD
    A[Game System] --> B[Resource Manager]
    A --> C[Act Controller]
    A --> D[Node System]
    A --> E[Strategy System]
    A --> F[Shadow System]
    A --> G[Meta Progression]
    
    C --> D
    D --> B
    E --> B
    F --> D
    F --> B
    G --> D
    
    H[Data Layer] --> D
    H --> E
    H --> F
    
    I[UI Layer] --> A
    A --> J[Save System]
```

### Component Responsibilities

**Game System**
- Управляет общим состоянием игры и переходами между фазами
- Координирует взаимодействие между компонентами
- Проверяет условия победы и поражения
- Обрабатывает сохранение и загрузку состояния

**Resource Manager**
- Отслеживает текущие значения пяти ресурсов
- Применяет модификации от выборов
- Определяет критические диапазоны
- Валидирует границы значений

**Act Controller**
- Управляет прогрессом через 5 актов
- Генерирует последовательность узлов для каждого акта
- Инициирует пороговые проверки между актами
- Отслеживает завершение актов

**Node System**
- Представляет события игроку
- Оценивает доступность выборов на основе условий
- Применяет последствия выборов к ресурсам
- Управляет ветвлением сюжета

**Strategy System**
- Предоставляет выбор стратегий-архетипов
- Устанавливает начальные значения ресурсов
- Разблокирует уникальные узлы для стратегии
- Связывает стратегию с соответствующими тенями

**Shadow System**
- Анализирует перекосы ресурсов при пороговых проверках
- Применяет негативные эффекты согласно активной стратегии
- Модифицирует доступность узлов или последствия выборов
- Создает риски без прямой блокировки контента

**Meta Progression**
- Хранит разблокированные "Понимания" в профиле игрока
- Разблокирует новые понимания при победе
- Расширяет доступные выборы в узлах
- Смягчает эффекты теней

### Data Flow

```mermaid
sequenceDiagram
    participant Player
    participant GameSystem
    participant NodeSystem
    participant ResourceManager
    participant ActController
    participant ShadowSystem
    
    Player->>GameSystem: Start Run
    GameSystem->>StrategySystem: Select Strategy
    StrategySystem->>ResourceManager: Set Initial Resources
    
    loop Each Act
        ActController->>NodeSystem: Generate Nodes
        loop Each Node
            NodeSystem->>Player: Present Choices
            Player->>NodeSystem: Select Choice
            NodeSystem->>ResourceManager: Apply Consequences
            ResourceManager->>GameSystem: Check Defeat (Resource = 0)
        end
        ActController->>ShadowSystem: Threshold Check
        ShadowSystem->>ResourceManager: Analyze Imbalances
        ShadowSystem->>GameSystem: Apply Shadow Effects
        GameSystem->>GameSystem: Check Defeat (3+ Critical)
    end
    
    GameSystem->>Player: Victory/Defeat
    GameSystem->>MetaProgression: Unlock Understandings
```

## Components and Interfaces

### GameState

Центральная структура данных, хранящая полное состояние текущего забега.

```typescript
interface GameState {
  // Run identification
  runId: string;
  startTimestamp: number;
  
  // Strategy
  selectedStrategy: StrategyId;
  
  // Progress
  currentAct: number; // 1-5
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
```

### Resources

```typescript
interface Resources {
  selfRelationship: number;      // Отношения с собой
  worldRelationship: number;     // Отношения с окружающим миром
  love: number;                  // Любовь
  freedom: number;               // Свобода
  safety: number;                // Безопасность
}

interface ResourceBounds {
  min: number;           // Minimum value (typically 0)
  max: number;           // Maximum value (typically 100)
  criticalThreshold: number;  // Below this is critical range
}

const RESOURCE_BOUNDS: ResourceBounds = {
  min: 0,
  max: 100,
  criticalThreshold: 20
};
```

### Strategy

```typescript
interface Strategy {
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

type StrategyId = string;
```

### Act

```typescript
interface Act {
  actNumber: number; // 1-5
  nodePool: NodeId[]; // Available nodes for this act
  requiredNodeCount: number; // 6-8 nodes per act
  thresholdCheck: ThresholdCheckConfig;
}

interface ThresholdCheckConfig {
  criticalResourceCount: number; // 3 or more triggers defeat
  shadowAnalysisEnabled: boolean;
}
```

### Node

```typescript
interface Node {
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
  validActs: number[]; // Which acts this node can appear in
}

type NodeId = string;
```

### Choice

```typescript
interface Choice {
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

type ChoiceId = string;

interface ResourceModification {
  resource: keyof Resources;
  delta: number; // Can be positive or negative
  reason: string; // For UI feedback
}
```

### Condition

```typescript
type Condition = 
  | ResourceCondition
  | ShadowCondition
  | UnderstandingCondition
  | HistoryCondition;

interface ResourceCondition {
  type: 'resource';
  resource: keyof Resources;
  operator: 'gt' | 'lt' | 'gte' | 'lte' | 'eq';
  value: number;
}

interface ShadowCondition {
  type: 'shadow';
  shadowId: ShadowId;
  active: boolean;
}

interface UnderstandingCondition {
  type: 'understanding';
  understandingId: UnderstandingId;
  unlocked: boolean;
}

interface HistoryCondition {
  type: 'history';
  choiceId: ChoiceId;
  selected: boolean;
}
```

### Shadow

```typescript
interface Shadow {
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

type ShadowId = string;

interface ImbalanceCondition {
  // Detects resource imbalances
  type: 'imbalance';
  highResources: (keyof Resources)[];  // Resources that are too high
  lowResources: (keyof Resources)[];   // Resources that are too low
  threshold: number; // Difference threshold
}

type ShadowEffect =
  | ModifyChoiceConsequences
  | ModifyNodeAvailability
  | AddRiskToChoices;

interface ModifyChoiceConsequences {
  type: 'modify_consequences';
  targetChoices: ChoiceId[] | 'all';
  additionalConsequences: ResourceModification[];
}

interface ModifyNodeAvailability {
  type: 'modify_availability';
  affectedNodes: NodeId[];
  availabilityModifier: Condition;
}

interface AddRiskToChoices {
  type: 'add_risk';
  riskDescription: string;
  consequenceMultiplier: number; // Amplifies negative consequences
}
```

### Understanding (Meta Progression)

```typescript
interface Understanding {
  id: UnderstandingId;
  name: string;
  description: string;
  
  // Unlock conditions
  unlockConditions: UnlockCondition[];
  
  // Effects on gameplay
  effects: UnderstandingEffect[];
}

type UnderstandingId = string;

interface UnlockCondition {
  type: 'victory' | 'specific_ending' | 'resource_threshold';
  details: any; // Specific to condition type
}

type UnderstandingEffect =
  | UnlockChoices
  | MitigateShadow
  | ExpandNodePool;

interface UnlockChoices {
  type: 'unlock_choices';
  choiceIds: ChoiceId[];
}

interface MitigateShadow {
  type: 'mitigate_shadow';
  shadowId: ShadowId;
  mitigationFactor: number; // 0.0 to 1.0, reduces shadow effect strength
}

interface ExpandNodePool {
  type: 'expand_pool';
  additionalNodes: NodeId[];
}
```

## Data Models

### Resource Management Model

Ресурсы представляют пять ключевых аспектов жизни персонажа. Каждый ресурс имеет числовое значение в диапазоне [0, 100].

**Resource Semantics:**

- **Отношения с собой** (selfRelationship): Самопринятие, самопознание, внутренняя гармония
- **Отношения с окружающим миром** (worldRelationship): Социальные связи, влияние на других, место в обществе
- **Любовь** (love): Романтические отношения, близость, эмоциональная связь
- **Свобода** (freedom): Автономия, независимость, возможность выбора
- **Безопасность** (safety): Стабильность, защищенность, предсказуемость

**Critical Range:**
- Ресурс считается критическим, если его значение ≤ 20
- Три или более критических ресурса при пороговой проверке приводят к поражению
- Любой ресурс = 0 немедленно приводит к поражению

**Resource Modification Rules:**
- Каждый выбор модифицирует 1-3 ресурса
- Модификации применяются атомарно (все сразу)
- После применения значения ограничиваются диапазоном [0, 100]
- Модификации логируются для истории и нарративного контекста

### Act Progression Model

Игра состоит из 5 актов, каждый представляет этап жизни персонажа.

**Act Structure:**
```
Act 1: 6-8 nodes → Threshold Check
Act 2: 6-8 nodes → Threshold Check
Act 3: 6-8 nodes → Threshold Check
Act 4: 6-8 nodes → Threshold Check
Act 5: 6-8 nodes → Victory Check
```

**Node Selection Algorithm:**
1. Фильтровать пул узлов по validActs (содержит текущий акт)
2. Фильтровать по availabilityConditions (ресурсы, тени, история)
3. Фильтровать по strategyExclusive (если указано, должно совпадать)
4. Случайно выбрать из оставшихся узлов
5. Гарантировать, что узел не повторяется в текущем акте

**Threshold Check Algorithm:**
```
function performThresholdCheck(gameState: GameState): ThresholdResult {
  // 1. Count critical resources
  const criticalCount = countCriticalResources(gameState.resources);
  
  // 2. Check defeat condition
  if (criticalCount >= 3) {
    return { result: 'defeat', reason: 'too_many_critical_resources' };
  }
  
  // 3. Analyze imbalances for shadows
  const imbalances = analyzeResourceImbalances(gameState.resources);
  
  // 4. Apply shadow effects
  const newShadows = determineShadows(imbalances, gameState.selectedStrategy);
  gameState.activeShadows.push(...newShadows);
  
  // 5. Proceed to next act
  return { result: 'continue', appliedShadows: newShadows };
}
```

### Choice Evaluation Model

Когда игрок выбирает решение, система оценивает его доступность и применяет последствия.

**Choice Availability Algorithm:**
```
function isChoiceAvailable(
  choice: Choice,
  gameState: GameState
): boolean {
  // Check all availability conditions
  for (const condition of choice.availabilityConditions) {
    if (!evaluateCondition(condition, gameState)) {
      return false;
    }
  }
  
  // Check understanding requirements
  for (const understandingId of choice.requiresUnderstandings) {
    if (!gameState.unlockedUnderstandings.includes(understandingId)) {
      return false;
    }
  }
  
  return true;
}
```

**Choice Application Algorithm:**
```
function applyChoice(
  choice: Choice,
  gameState: GameState
): void {
  // 1. Apply base consequences
  for (const modification of choice.consequences) {
    applyResourceModification(gameState.resources, modification);
  }
  
  // 2. Apply shadow modifications
  for (const shadow of gameState.activeShadows) {
    applyShadowEffects(shadow, choice, gameState);
  }
  
  // 3. Clamp resources to valid range
  clampResources(gameState.resources);
  
  // 4. Record choice in history
  gameState.choiceHistory.push({
    choiceId: choice.id,
    timestamp: Date.now(),
    resourcesBefore: { ...gameState.resources },
    resourcesAfter: { ...gameState.resources }
  });
  
  // 5. Unlock narrative branches
  for (const nodeId of choice.unlocksNodes) {
    // Mark node as available for future acts
    markNodeAvailable(nodeId, gameState);
  }
  
  // 6. Check immediate defeat condition
  if (hasResourceAtZero(gameState.resources)) {
    triggerDefeat(gameState, 'resource_depleted');
  }
}
```

### Shadow Activation Model

Тени активируются при пороговых проверках на основе анализа перекосов ресурсов.

**Imbalance Detection Algorithm:**
```
function analyzeResourceImbalances(resources: Resources): Imbalance[] {
  const imbalances: Imbalance[] = [];
  const resourceValues = Object.entries(resources);
  
  // Calculate mean and standard deviation
  const mean = calculateMean(resourceValues);
  const stdDev = calculateStdDev(resourceValues, mean);
  
  // Identify outliers (resources significantly above/below mean)
  for (const [resource, value] of resourceValues) {
    const deviation = value - mean;
    
    if (Math.abs(deviation) > stdDev * 1.5) {
      imbalances.push({
        resource: resource as keyof Resources,
        type: deviation > 0 ? 'high' : 'low',
        severity: Math.abs(deviation) / stdDev
      });
    }
  }
  
  return imbalances;
}
```

**Shadow Determination Algorithm:**
```
function determineShadows(
  imbalances: Imbalance[],
  strategyId: StrategyId
): Shadow[] {
  const strategy = getStrategy(strategyId);
  const applicableShadows: Shadow[] = [];
  
  for (const shadowId of strategy.associatedShadows) {
    const shadow = getShadow(shadowId);
    
    // Check if imbalances match shadow trigger conditions
    if (matchesTriggerConditions(shadow.triggerConditions, imbalances)) {
      applicableShadows.push(shadow);
    }
  }
  
  return applicableShadows;
}
```

### Meta Progression Model

"Понимания" разблокируются при победе и сохраняются между забегами.

**Understanding Unlock Algorithm:**
```
function unlockUnderstandings(
  gameState: GameState,
  playerProfile: PlayerProfile
): UnderstandingId[] {
  const newUnderstandings: UnderstandingId[] = [];
  
  for (const understanding of getAllUnderstandings()) {
    // Skip if already unlocked
    if (playerProfile.unlockedUnderstandings.includes(understanding.id)) {
      continue;
    }
    
    // Check unlock conditions
    if (meetsUnlockConditions(understanding.unlockConditions, gameState)) {
      newUnderstandings.push(understanding.id);
      playerProfile.unlockedUnderstandings.push(understanding.id);
    }
  }
  
  savePlayerProfile(playerProfile);
  return newUnderstandings;
}
```

### Data File Structure

Все игровые данные хранятся в JSON-файлах для легкого расширения.

**Directory Structure:**
```
data/
  strategies/
    strategy_1.json
    strategy_2.json
    ...
  nodes/
    act_1/
      node_1_1.json
      node_1_2.json
      ...
    act_2/
      ...
  shadows/
    shadow_1.json
    shadow_2.json
    ...
  understandings/
    understanding_1.json
    understanding_2.json
    ...
  localization/
    en.json
    ru.json
    ...
```

**Example Node Data File:**
```json
{
  "id": "node_act1_career_choice",
  "title": "Развилка карьеры",
  "description": "Перед тобой выбор профессионального пути",
  "narrativeText": "Ты стоишь на пороге важного решения...",
  "validActs": [1],
  "availabilityConditions": [],
  "choices": [
    {
      "id": "choice_stable_job",
      "text": "Выбрать стабильную работу",
      "consequences": [
        { "resource": "safety", "delta": 15, "reason": "Стабильность" },
        { "resource": "freedom", "delta": -10, "reason": "Ограничения" }
      ],
      "availabilityConditions": [],
      "unlocksNodes": ["node_act2_corporate_life"],
      "requiresUnderstandings": []
    },
    {
      "id": "choice_creative_path",
      "text": "Пойти творческим путем",
      "consequences": [
        { "resource": "freedom", "delta": 15, "reason": "Свобода выбора" },
        { "resource": "safety", "delta": -10, "reason": "Неопределенность" }
      ],
      "availabilityConditions": [],
      "unlocksNodes": ["node_act2_artist_struggle"],
      "requiresUnderstandings": []
    }
  ]
}
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Resource Bounds Invariant

*For any* sequence of resource modifications (from choices, shadows, or any other source), all resource values SHALL remain within the valid bounds [0, 100] after each modification.

**Validates: Requirements 1.2, 1.5**

### Property 2: Choice Consequence Application

*For any* choice with defined consequences, when that choice is selected, the Resource_Manager SHALL modify exactly the resources specified in the consequences by the specified deltas, and no other resources.

**Validates: Requirements 1.3, 3.2**

### Property 3: Critical Range Detection

*For any* resource value, the system SHALL correctly identify whether it is in the critical range (value ≤ criticalThreshold) at any point in time.

**Validates: Requirements 1.4**

### Property 4: Act Node Count

*For any* generated act, the number of nodes SHALL be between 6 and 8 inclusive.

**Validates: Requirements 2.2**

### Property 5: Threshold Check Sequence

*For any* act completion, a threshold check SHALL occur before advancing to the next act, and the threshold check SHALL evaluate all resources and apply shadow effects before progression.

**Validates: Requirements 2.3, 9.1, 9.2, 9.4**

### Property 6: Node Choice Count

*For any* node presented to the player, the number of available choices (after filtering by availability conditions) SHALL be between 2 and 4 inclusive.

**Validates: Requirements 3.1**

### Property 7: Choice Availability Filtering

*For any* choice with availability conditions, that choice SHALL only be presented to the player if all conditions evaluate to true given the current game state.

**Validates: Requirements 3.3**

### Property 8: Story Branch Unlocking

*For any* choice that specifies unlocked nodes, when that choice is applied, all specified nodes SHALL become available for selection in future acts (subject to their own availability conditions).

**Validates: Requirements 3.4**

### Property 9: Minimum Choice Availability

*For any* node presented to the player, at least one choice SHALL always be available after filtering by availability conditions.

**Validates: Requirements 3.5**

### Property 10: Strategy Initial Resources

*For any* strategy selection, the initial resource values SHALL be set exactly to the values defined in the strategy's initialResources configuration.

**Validates: Requirements 4.2**

### Property 11: Strategy Content Association

*For any* selected strategy, all unique nodes and associated shadows defined for that strategy SHALL be linked to the game state and available for activation during the run.

**Validates: Requirements 4.3, 4.4**

### Property 12: Strategy Immutability

*For any* run, the selected strategy at the start SHALL remain unchanged throughout the entire run until victory or defeat.

**Validates: Requirements 4.5**

### Property 13: Resource Zero Defeat

*For any* game state where at least one resource value equals 0, the game SHALL immediately transition to defeat state with the reason "resource_depleted".

**Validates: Requirements 5.1**

### Property 14: Critical Resource Defeat

*For any* threshold check, if three or more resources are in the critical range, the game SHALL transition to defeat state with the reason "too_many_critical_resources".

**Validates: Requirements 5.2, 5.3**

### Property 15: Victory Conditions

*For any* game state after completing Act 5, if all resources are above 0 and fewer than three resources are in critical range, the game SHALL transition to victory state.

**Validates: Requirements 6.2**

### Property 16: Victory Understanding Unlock

*For any* victory, all understandings whose unlock conditions are met by the final game state SHALL be unlocked and added to the player profile.

**Validates: Requirements 6.3, 8.1**

### Property 17: Shadow Application on Imbalance

*For any* threshold check where resource imbalances are detected that match a shadow's trigger conditions, that shadow SHALL be activated and its effects applied to subsequent gameplay.

**Validates: Requirements 7.2, 9.3**

### Property 18: Shadow Effect Modification

*For any* active shadow with defined effects, those effects SHALL modify node availability, choice consequences, or introduce risks according to the shadow's effect configuration.

**Validates: Requirements 7.3**

### Property 19: Understanding Persistence Round-Trip

*For any* understanding unlocked during a run, that understanding SHALL be stored in the player profile and SHALL be retrievable in all subsequent game sessions.

**Validates: Requirements 8.2**

### Property 20: Understanding Availability

*For any* new run start, all understandings previously unlocked in the player profile SHALL be available and their effects SHALL be active.

**Validates: Requirements 8.3**

### Property 21: Understanding Choice Expansion

*For any* understanding with unlock_choices effects, all choices specified in those effects SHALL become available in relevant nodes when the understanding is unlocked.

**Validates: Requirements 8.4**

### Property 22: Understanding Resource Restriction

*For any* understanding effect, it SHALL NOT directly increase or decrease resource values; understandings may only affect choice availability, shadow mitigation, or node pool expansion.

**Validates: Requirements 8.5**

### Property 23: Understanding Shadow Mitigation

*For any* understanding with mitigate_shadow effects, the specified shadow's effects SHALL be reduced by the mitigation factor when that shadow is active.

**Validates: Requirements 8.6**

### Property 24: Act Progression After Threshold

*For any* threshold check that does not result in defeat, the Act_Controller SHALL advance to the next act (or victory evaluation if Act 5 is complete).

**Validates: Requirements 9.5**

### Property 25: Data-Driven Node Loading

*For any* node in the game, it SHALL be loadable from a JSON data file with a consistent schema, and the node's behavior SHALL be entirely determined by that data.

**Validates: Requirements 11.1**

### Property 26: Data-Driven Strategy Loading

*For any* strategy in the game, it SHALL be loadable from a JSON data file with a consistent schema, and the strategy's behavior SHALL be entirely determined by that data.

**Validates: Requirements 11.2**

### Property 27: Unified Node Schema

*For any* two nodes in the system, regardless of which act they belong to, they SHALL conform to the same data schema and be processable by the same node evaluation logic.

**Validates: Requirements 11.3**

### Property 28: Mixed Consequence Trade-offs

*For any* choice in the game, if it modifies multiple resources, it SHOULD include both positive and negative modifications (at least one positive delta and one negative delta) to create meaningful trade-offs.

**Validates: Requirements 12.3**

### Property 29: Extreme Value Shadow Risk

*For any* resource value that is extreme (either very high >80 or very low <20), there SHALL exist at least one shadow trigger condition that can activate based on that extreme value.

**Validates: Requirements 12.4**

### Property 30: Critical Range Feedback

*For any* resource that transitions from non-critical to critical range, the game SHALL generate a feedback event that can be displayed to the player.

**Validates: Requirements 13.3**


## Error Handling

### Resource Modification Errors

**Invalid Resource Values**
- When: Resource modification would result in value outside [0, 100]
- Handling: Clamp value to bounds, log warning with context
- Recovery: Continue with clamped value

**Missing Resource Definition**
- When: Choice references non-existent resource
- Handling: Throw validation error during data loading
- Recovery: Fail fast - invalid data must be fixed

### Node and Choice Errors

**No Available Choices**
- When: All choices in a node fail availability conditions
- Handling: This violates Property 9 - should never occur if data is correct
- Recovery: Log critical error, provide emergency fallback choice with neutral consequences
- Prevention: Validate during data loading that at least one choice has no conditions or always-true conditions

**Invalid Choice Consequences**
- When: Choice consequence references invalid resource or has malformed delta
- Handling: Throw validation error during data loading
- Recovery: Fail fast - invalid data must be fixed

**Circular Node Dependencies**
- When: Node A unlocks Node B which unlocks Node A
- Handling: Detect during data validation
- Recovery: Fail fast - circular dependencies must be resolved

### Strategy Errors

**Invalid Initial Resources**
- When: Strategy defines initial resource values outside valid bounds
- Handling: Throw validation error during data loading
- Recovery: Fail fast - invalid data must be fixed

**Missing Strategy Data**
- When: Game references strategy ID that doesn't exist
- Handling: Throw error during strategy selection
- Recovery: Fail fast - all referenced strategies must exist

### Shadow Errors

**Invalid Shadow Trigger**
- When: Shadow trigger condition references non-existent resource or has invalid threshold
- Handling: Throw validation error during data loading
- Recovery: Fail fast - invalid data must be fixed

**Shadow Effect Application Failure**
- When: Shadow effect cannot be applied due to missing target
- Handling: Log warning, skip that specific effect
- Recovery: Continue with other shadow effects

### Data Loading Errors

**Malformed JSON**
- When: Data file contains invalid JSON syntax
- Handling: Throw parsing error with file name and line number
- Recovery: Fail fast - data must be valid JSON

**Schema Validation Failure**
- When: Data file doesn't match expected schema
- Handling: Throw validation error with specific field and expected type
- Recovery: Fail fast - data must conform to schema

**Missing Required Files**
- When: Expected data file doesn't exist
- Handling: Throw error listing missing files
- Recovery: Fail fast - all required data must be present

### Save/Load Errors

**Corrupted Save Data**
- When: Save file is corrupted or has invalid format
- Handling: Log error, notify player
- Recovery: Offer to start new run, preserve backup if available

**Version Mismatch**
- When: Save file is from incompatible game version
- Handling: Attempt migration if possible, otherwise notify player
- Recovery: Offer to start new run with current version

**Save Write Failure**
- When: Cannot write save file (disk full, permissions, etc.)
- Handling: Notify player immediately, keep game state in memory
- Recovery: Retry save, offer alternative save location

### Meta Progression Errors

**Understanding Unlock Failure**
- When: Cannot save unlocked understanding to player profile
- Handling: Log error, keep understanding in memory for current session
- Recovery: Retry save on next opportunity, notify player of issue

**Profile Corruption**
- When: Player profile data is corrupted
- Handling: Log error, attempt to recover partial data
- Recovery: Create new profile if recovery fails, notify player

### Runtime Errors

**Infinite Loop Detection**
- When: Game state appears stuck (same node repeated many times)
- Handling: Log critical error with game state snapshot
- Recovery: Offer player option to skip to next act or restart run

**Memory Exhaustion**
- When: Game state grows unexpectedly large
- Handling: Log warning when approaching limits
- Recovery: Trim old history data, keep only essential state

## Testing Strategy

### Dual Testing Approach

This project requires both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests** verify specific examples, edge cases, and error conditions
- **Property tests** verify universal properties across all inputs
- Both approaches are complementary and necessary for correctness

### Unit Testing

Unit tests focus on:

1. **Specific Examples**
   - Example: A specific choice modifies resources correctly
   - Example: A specific strategy sets correct initial values
   - Example: A specific shadow activates under known conditions

2. **Edge Cases**
   - Empty resource modifications (delta = 0)
   - Boundary values (resource at exactly 0, 20, 100)
   - Single-choice nodes
   - Acts with minimum (6) and maximum (8) nodes

3. **Error Conditions**
   - Invalid data file formats
   - Missing required fields
   - Circular dependencies
   - Save/load failures

4. **Integration Points**
   - Game state serialization/deserialization
   - Data file loading and validation
   - UI event handling
   - Save system integration

**Unit Test Guidelines:**
- Keep unit tests focused and fast
- Don't write exhaustive unit tests for cases covered by property tests
- Use unit tests to document expected behavior through examples
- Test error handling paths explicitly

### Property-Based Testing

Property-based testing is the primary method for verifying correctness properties defined in this document.

**Framework Selection:**
- JavaScript/TypeScript: Use `fast-check` library
- Python: Use `hypothesis` library
- Other languages: Select appropriate PBT framework

**Configuration:**
- Each property test MUST run minimum 100 iterations
- Use appropriate generators for game state, resources, choices, etc.
- Seed random generation for reproducibility

**Property Test Structure:**

Each correctness property from this document MUST be implemented as a property-based test with the following structure:

```typescript
// Example property test structure
import fc from 'fast-check';

describe('Property 1: Resource Bounds Invariant', () => {
  it('should maintain resource bounds after any modification', () => {
    // Feature: life-strategy-roguelike, Property 1: For any sequence of resource modifications, all resource values SHALL remain within valid bounds [0, 100]
    
    fc.assert(
      fc.property(
        fc.record({
          selfRelationship: fc.integer(0, 100),
          worldRelationship: fc.integer(0, 100),
          love: fc.integer(0, 100),
          freedom: fc.integer(0, 100),
          safety: fc.integer(0, 100),
        }),
        fc.array(fc.record({
          resource: fc.constantFrom('selfRelationship', 'worldRelationship', 'love', 'freedom', 'safety'),
          delta: fc.integer(-50, 50)
        })),
        (initialResources, modifications) => {
          const resources = { ...initialResources };
          const manager = new ResourceManager(resources);
          
          for (const mod of modifications) {
            manager.applyModification(mod);
          }
          
          // All resources must be within bounds
          return Object.values(manager.getResources()).every(
            value => value >= 0 && value <= 100
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

**Test Tagging:**

Each property test MUST include a comment tag in the format:
```
// Feature: life-strategy-roguelike, Property {number}: {property_text}
```

This links the test to the design document property.

**Generator Design:**

Create reusable generators for:

1. **Resources**: Valid resource objects with values in [0, 100]
2. **Choices**: Valid choice objects with consequences
3. **Nodes**: Valid node objects with choices and conditions
4. **Strategies**: Valid strategy objects with initial resources
5. **Game States**: Complete game states at various progression points
6. **Shadows**: Valid shadow objects with triggers and effects
7. **Modifications**: Resource modification objects

**Example Generators:**

```typescript
// Resource generator
const resourceGen = fc.record({
  selfRelationship: fc.integer(0, 100),
  worldRelationship: fc.integer(0, 100),
  love: fc.integer(0, 100),
  freedom: fc.integer(0, 100),
  safety: fc.integer(0, 100),
});

// Choice generator
const choiceGen = fc.record({
  id: fc.string(),
  text: fc.string(),
  consequences: fc.array(
    fc.record({
      resource: fc.constantFrom('selfRelationship', 'worldRelationship', 'love', 'freedom', 'safety'),
      delta: fc.integer(-30, 30),
      reason: fc.string()
    }),
    { minLength: 1, maxLength: 3 }
  ),
  availabilityConditions: fc.array(conditionGen),
  unlocksNodes: fc.array(fc.string()),
  requiresUnderstandings: fc.array(fc.string())
});

// Game state generator
const gameStateGen = fc.record({
  runId: fc.uuid(),
  selectedStrategy: fc.string(),
  currentAct: fc.integer(1, 5),
  currentNodeIndex: fc.integer(0, 7),
  resources: resourceGen,
  activeShadows: fc.array(shadowGen),
  unlockedUnderstandings: fc.array(fc.string()),
  choiceHistory: fc.array(choiceRecordGen)
});
```

### Property Test Coverage

Each of the 30 correctness properties MUST have at least one corresponding property-based test:

| Property | Test Focus | Key Generators |
|----------|------------|----------------|
| 1 | Resource bounds after modifications | resources, modifications |
| 2 | Choice consequence application | choices, resources |
| 3 | Critical range detection | resources |
| 4 | Act node count | act configuration |
| 5 | Threshold check sequence | game state, act completion |
| 6 | Node choice count | nodes, game state |
| 7 | Choice availability filtering | choices, conditions, game state |
| 8 | Story branch unlocking | choices, game state |
| 9 | Minimum choice availability | nodes, game state |
| 10 | Strategy initial resources | strategies |
| 11 | Strategy content association | strategies, nodes, shadows |
| 12 | Strategy immutability | game state, run progression |
| 13 | Resource zero defeat | resources, game state |
| 14 | Critical resource defeat | resources, threshold checks |
| 15 | Victory conditions | game state, act 5 completion |
| 16 | Victory understanding unlock | game state, understandings |
| 17 | Shadow application | imbalances, shadows, strategies |
| 18 | Shadow effect modification | shadows, nodes, choices |
| 19 | Understanding persistence | understandings, save/load |
| 20 | Understanding availability | understandings, run start |
| 21 | Understanding choice expansion | understandings, choices |
| 22 | Understanding resource restriction | understandings, effects |
| 23 | Understanding shadow mitigation | understandings, shadows |
| 24 | Act progression | threshold checks, acts |
| 25 | Data-driven node loading | node data files |
| 26 | Data-driven strategy loading | strategy data files |
| 27 | Unified node schema | nodes from different acts |
| 28 | Mixed consequence trade-offs | choices, consequences |
| 29 | Extreme value shadow risk | resources, shadows |
| 30 | Critical range feedback | resources, events |

### Integration Testing

Integration tests verify interactions between components:

1. **Full Run Simulation**
   - Start run → select strategy → play through all acts → victory/defeat
   - Verify state consistency at each step

2. **Save/Load Cycle**
   - Create game state → save → load → verify equivalence
   - Test at various points in run progression

3. **Data Loading Pipeline**
   - Load all data files → validate schemas → verify references
   - Ensure all node/strategy/shadow IDs are resolvable

4. **Meta Progression Flow**
   - Complete run → unlock understandings → start new run → verify effects

### Test Data Management

**Test Data Organization:**
```
tests/
  unit/
    resource-manager.test.ts
    act-controller.test.ts
    node-system.test.ts
    ...
  property/
    resource-properties.test.ts
    choice-properties.test.ts
    shadow-properties.test.ts
    ...
  integration/
    full-run.test.ts
    save-load.test.ts
    data-loading.test.ts
    ...
  fixtures/
    nodes/
      test-node-1.json
      test-node-2.json
    strategies/
      test-strategy-1.json
    ...
```

**Fixture Guidelines:**
- Keep test fixtures minimal and focused
- Use realistic data that matches production schema
- Document the purpose of each fixture
- Avoid duplicating fixtures across tests

### Performance Testing

While not the primary focus, basic performance tests ensure scalability:

1. **Large State Handling**
   - Game state with maximum history size
   - Verify operations remain fast (<100ms)

2. **Data Loading Performance**
   - Load all game data files
   - Verify loading completes in reasonable time (<5s)

3. **Save/Load Performance**
   - Save and load large game states
   - Verify operations complete quickly (<1s)

### Continuous Integration

All tests MUST pass before merging:
- Unit tests: Fast feedback on basic functionality
- Property tests: Comprehensive correctness verification
- Integration tests: End-to-end validation
- Linting and type checking: Code quality

**CI Pipeline:**
```
1. Lint and type check
2. Run unit tests (fast)
3. Run property tests (slower, 100+ iterations each)
4. Run integration tests
5. Generate coverage report
6. Build and package
```

### Test Maintenance

- Update property tests when correctness properties change
- Keep generators in sync with data schemas
- Review and update test coverage when adding features
- Regularly review failing tests for insights into edge cases

