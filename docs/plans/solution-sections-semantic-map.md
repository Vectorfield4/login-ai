# Solution section semantics

Status: approved and implemented (LA-4, 2026-12-08). The 34 current sections have explicit semantic types; the type controls contents grouping and is emitted as `data-section-type`. The existing card/list presentation is preserved.

## Proposed types and contents groups

| Type | Meaning | Contents group |
|---|---|---|
| `impact` | Business effect, operating economics, or outcome | Solution |
| `workflow` | A customer or team journey and its handoffs | Delivery |
| `readiness` | Data, systems, equipment, or prerequisites needed to start | Delivery |
| `controls` | Quality criteria, review, monitoring, access, or limitations | Delivery |
| `scope` | What the engagement includes | Solution |
| `capability` | A solution capability grouped by output or modality | Solution |

The proposed renderer would retain the current card and list treatment for all six types. The type would drive contents grouping and a stable semantic attribute; this draft does not propose different visual components.

## Proposed mapping by current Russian heading

| Solution | Current section heading | Proposed type |
|---|---|---|
| `agentic-systems` | Считаем экономику внедрения агентов по живым цифрам | `impact` |
| `agentic-systems` | Интеграция, качество данных и права доступа | `readiness` |
| `agentic-systems` | Контроль, логи и новые роли для команды | `controls` |
| `app-development-systems` | Как работает фабрика приложений изнутри | `workflow` |
| `app-development-systems` | Экономика ИИ-разработки: цена за задачу | `impact` |
| `app-development-systems` | Границы фабрики: где ждать проблем | `controls` |
| `computer-vision` | Сначала решаем, что считать браком | `controls` |
| `computer-vision` | Где зрение окупается в первый квартал | `impact` |
| `computer-vision` | Что понадобится от данных и оборудования | `readiness` |
| `content-generation` | Тексты | `capability` |
| `content-generation` | Изображения | `capability` |
| `content-generation` | Видео | `capability` |
| `content-generation` | Голос и аудио | `capability` |
| `content-generation` | Локализация | `capability` |
| `content-generation` | Презентации | `capability` |
| `customer-experience` | Аналитика и контроль качества сервиса | `controls` |
| `customer-experience` | Интеллектуальная маршрутизация и распределение нагрузки | `workflow` |
| `customer-experience` | Проактивное удержание клиентов и восстановление лояльности | `impact` |
| `defect-detection` | Проверка камеры и порогов контроля | `controls` |
| `defect-detection` | Что входит | `scope` |
| `interior-3d-visualization` | Проверка модели до публикации | `controls` |
| `interior-3d-visualization` | Что входит | `scope` |
| `manufacturers` | Что считаем до старта | `impact` |
| `manufacturers` | Интеграция, качество данных и права | `readiness` |
| `manufacturers` | Контроль, журнал и новые роли | `controls` |
| `manufacturers` | Поддержка и развитие | `workflow` |
| `medical-clinics` | Поток пациентов от звонка до приёма | `workflow` |
| `medical-clinics` | Документы, которые врач получает готовыми | `capability` |
| `medical-clinics` | Качество сервиса и возврат пациентов | `impact` |
| `real-estate` | Что видит покупатель | `workflow` |
| `real-estate` | Как работает отдел продаж | `workflow` |
| `reputation-management` | Как рейтинг превращается в продажи | `impact` |
| `reputation-management` | Следим за упоминаниями шире отзывов | `readiness` |
| `reputation-management` | Ответы на отзывы, которые не отталкивают | `workflow` |

## Implementation

- SolutionSection.type is required and uses one of the six types above.
- getSolutionContents groups impact, scope, and capability under Solution; workflow, eadiness, and controls under Delivery.
- The solution renderer emits data-section-type while keeping the existing section markup for all types.
- src/entities/solution/model/contents.test.ts checks that each section has a supported type and its contents link appears in the mapped group.
