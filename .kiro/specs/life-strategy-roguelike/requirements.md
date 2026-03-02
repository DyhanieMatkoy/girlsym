# Requirements Document

## Introduction

Игра-рогалик про девушку и её стратегию жизни. Игрок проходит через 5 актов жизненных событий, принимая решения, которые влияют на пять ключевых ресурсов. Выбор стратегии-архетипа в начале забега определяет стартовые условия и уникальные события. Цель — пройти все акты, сохраняя баланс ресурсов и избегая критических перекосов.

## Glossary

- **Game_System**: Основная игровая система, управляющая логикой игры
- **Resource_Manager**: Компонент, отслеживающий и обновляющий пять ресурсов игрока
- **Act_Controller**: Компонент, управляющий прохождением актов и переходами между ними
- **Node_System**: Система событий-узлов, представляющих игровые ситуации
- **Strategy_System**: Система стратегий-архетипов, определяющих стиль игры
- **Shadow_System**: Система теней перекосов, применяющая негативные эффекты
- **Meta_Progression**: Система метапрогрессии через "Понимания"
- **Player**: Игрок, управляющий персонажем
- **Run**: Один полный забег игры от начала до победы или поражения
- **Act**: Один из пяти этапов забега, содержащий 6-8 узлов
- **Node**: Событие с выбором решений
- **Choice**: Один из вариантов решения в узле
- **Resource**: Один из пяти параметров состояния персонажа
- **Strategy**: Стратегия-архетип, выбираемая в начале забега
- **Shadow**: Негативный эффект от перекоса ресурсов
- **Understanding**: Разблокируемое знание, расширяющее возможности в будущих забегах
- **Threshold_Check**: Проверка состояния ресурсов между актами
- **Critical_Range**: Опасный диапазон значений ресурса (близкий к 0)

## Requirements

### Requirement 1: Resource Management

**User Story:** Как игрок, я хочу управлять пятью ключевыми ресурсами через свои решения, чтобы поддерживать устойчивую жизненную траекторию.

#### Acceptance Criteria

1. THE Resource_Manager SHALL track five resources: "Отношения с собой", "Отношения с окружающим миром", "Любовь", "Свобода", "Безопасность"
2. THE Resource_Manager SHALL maintain each Resource value within a defined numeric range
3. WHEN a Choice is selected, THE Resource_Manager SHALL modify 1 to 3 Resources according to the Choice consequences
4. THE Resource_Manager SHALL identify when a Resource enters Critical_Range
5. FOR ALL Resources, THE Resource_Manager SHALL preserve the invariant that resource values remain within valid bounds after any modification

### Requirement 2: Act Structure

**User Story:** Как игрок, я хочу проходить через структурированные акты жизни, чтобы испытать развитие истории персонажа.

#### Acceptance Criteria

1. THE Act_Controller SHALL organize each Run into exactly 5 Acts
2. THE Act_Controller SHALL populate each Act with 6 to 8 Nodes
3. WHEN an Act is completed, THE Act_Controller SHALL initiate a Threshold_Check before proceeding to the next Act
4. THE Act_Controller SHALL track the current Act number and progress within the Act

### Requirement 3: Node Events and Choices

**User Story:** Как игрок, я хочу сталкиваться с жизненными событиями и выбирать решения, чтобы формировать траекторию персонажа.

#### Acceptance Criteria

1. WHEN a Node is presented, THE Node_System SHALL display 2 to 4 Choices to the Player
2. WHEN a Player selects a Choice, THE Node_System SHALL apply the Choice consequences to Resources
3. THE Node_System SHALL evaluate Choice availability conditions before presenting Choices
4. WHEN a Choice is applied, THE Node_System SHALL unlock subsequent story branches according to Choice effects
5. THE Node_System SHALL ensure that at least one Choice is always available to the Player

### Requirement 4: Strategy Selection

**User Story:** Как игрок, я хочу выбрать стратегию-архетип в начале забега, чтобы определить стартовые условия и уникальный игровой опыт.

#### Acceptance Criteria

1. WHEN a Run starts, THE Strategy_System SHALL present available Strategies to the Player
2. WHEN a Player selects a Strategy, THE Strategy_System SHALL set initial Resource values according to the Strategy definition
3. THE Strategy_System SHALL unlock unique Nodes specific to the selected Strategy
4. THE Strategy_System SHALL associate Shadow effects with the selected Strategy
5. THE Strategy_System SHALL maintain the selected Strategy throughout the entire Run

### Requirement 5: Defeat Conditions

**User Story:** Как игрок, я хочу понимать условия поражения, чтобы избегать критических ошибок в управлении ресурсами.

#### Acceptance Criteria

1. WHEN any Resource value reaches 0, THE Game_System SHALL end the Run with defeat
2. WHEN a Threshold_Check occurs, THE Game_System SHALL count Resources in Critical_Range
3. IF three or more Resources are in Critical_Range during a Threshold_Check, THEN THE Game_System SHALL end the Run with defeat
4. WHEN defeat occurs, THE Game_System SHALL display the defeat reason to the Player

### Requirement 6: Victory Conditions

**User Story:** Как игрок, я хочу успешно завершить все пять актов, чтобы достичь победы и завершить историю персонажа.

#### Acceptance Criteria

1. WHEN the Player completes Act 5, THE Game_System SHALL evaluate victory conditions
2. IF all Resources are above 0 and fewer than three Resources are in Critical_Range, THEN THE Game_System SHALL end the Run with victory
3. WHEN victory occurs, THE Game_System SHALL unlock new Understandings for Meta_Progression
4. THE Game_System SHALL preserve the narrative goal of the Run upon victory

### Requirement 7: Shadow System

**User Story:** Как игрок, я хочу испытывать последствия перекосов в ресурсах через систему теней, чтобы мои решения имели значимые риски.

#### Acceptance Criteria

1. WHEN a Threshold_Check occurs, THE Shadow_System SHALL analyze Resource imbalances
2. WHEN Resource imbalances are detected, THE Shadow_System SHALL apply Shadow effects according to the active Strategy
3. THE Shadow_System SHALL modify subsequent Node availability or Choice consequences based on active Shadows
4. THE Shadow_System SHALL not directly block content, but SHALL introduce risks and challenges

### Requirement 8: Meta Progression

**User Story:** Как игрок, я хочу разблокировать "Понимания" между забегами, чтобы расширять свои возможности в будущих прохождениях.

#### Acceptance Criteria

1. WHEN a Run ends with victory, THE Meta_Progression SHALL unlock new Understandings based on Run achievements
2. THE Meta_Progression SHALL store Understandings in the Player profile persistently
3. WHEN a new Run starts, THE Meta_Progression SHALL make unlocked Understandings available
4. WHERE an Understanding is unlocked, THE Node_System SHALL expand available Choices in relevant Nodes
5. THE Meta_Progression SHALL not increase Resource values directly
6. WHERE an Understanding is unlocked, THE Shadow_System SHALL mitigate specific Shadow effects

### Requirement 9: Threshold Checks

**User Story:** Как игрок, я хочу проходить пороговые проверки между актами, чтобы оценивать устойчивость моей стратегии.

#### Acceptance Criteria

1. WHEN an Act is completed, THE Act_Controller SHALL perform a Threshold_Check
2. WHEN a Threshold_Check occurs, THE Act_Controller SHALL evaluate all Resource values
3. WHEN a Threshold_Check occurs, THE Shadow_System SHALL apply Shadow effects based on Resource imbalances
4. WHEN a Threshold_Check occurs, THE Game_System SHALL evaluate defeat conditions
5. IF defeat conditions are not met, THEN THE Act_Controller SHALL proceed to the next Act

### Requirement 10: Content Tone and Style

**User Story:** Как игрок, я хочу испытывать поэтичный и ясный игровой опыт с теплой эстетикой, чтобы погрузиться в историю о жизненных выборах.

#### Acceptance Criteria

1. THE Node_System SHALL present events with poetic but clear narrative text
2. THE Game_System SHALL focus Node content on life choices rather than combat mechanics
3. THE Game_System SHALL maintain a warm, handwritten visual aesthetic throughout the interface
4. THE Node_System SHALL ensure narrative clarity while preserving emotional depth

### Requirement 11: Data-Driven Design

**User Story:** Как разработчик, я хочу хранить все события и стратегии в данных, чтобы легко расширять контент без изменения кода.

#### Acceptance Criteria

1. THE Node_System SHALL load Node definitions from data files
2. THE Strategy_System SHALL load Strategy definitions from data files
3. THE Game_System SHALL use a unified data format for all Nodes across all Acts
4. THE Game_System SHALL store localization separately from game logic
5. THE Game_System SHALL support adding new Acts and story branches through data files only

### Requirement 12: Resource Trade-offs

**User Story:** Как игрок, я хочу, чтобы каждый ресурс имел значимые компромиссы, чтобы не существовало доминирующей стратегии.

#### Acceptance Criteria

1. THE Resource_Manager SHALL ensure that Choices affecting Resources create meaningful trade-offs
2. THE Game_System SHALL balance Resource modifications to prevent any single Resource from being strictly superior
3. THE Node_System SHALL design Choice consequences such that gaining one Resource often costs another
4. THE Shadow_System SHALL introduce risks for extreme Resource values in any direction

### Requirement 13: Critical Threshold Frequency

**User Story:** Как игрок, я хочу, чтобы критические пороги пересекались с умеренной частотой, чтобы игра была вызовом, но не фрустрацией.

#### Acceptance Criteria

1. THE Game_System SHALL balance Resource modifications such that Critical_Range is crossed 1 to 2 times per Act during average gameplay
2. THE Resource_Manager SHALL define Critical_Range thresholds that provide clear warning before defeat
3. THE Game_System SHALL provide feedback when a Resource enters Critical_Range
