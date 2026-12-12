# Топ-10 целей Яндекс Метрики по сайту

## Основание и ограничения

Список составлен по фактической разметке `data-ym-goal` в страницах и
компонентах сайта, а также по маршрутам `src/pages/`. В счётчике `109615934`
сейчас есть автоцель клика по email, пользовательская цель CTF и две созданные
29 ноября 2026 года цели `calculator_primary` и `solution_detail_offer`. Поэтому
приоритеты ниже — продуктовая оценка близости действия к B2B-обращению, а не
ранжирование по накопленной конверсии.

Сайт не отправляет заявку через собственную форму: калькулятор ведёт на
контакты, а страница контактов показывает email. Следовательно, клики на CTA и
переход к контактам измеряют намерение, но не подтверждённую заявку. Цель
«заявка отправлена» появится только вместе с реальным подтверждением отправки.

## Рекомендуемые цели

| Приоритет | ID цели | Что фиксировать | Покрытие |
| --- | --- | --- | --- |
| 1 | `calculator_contact` | Нажатие основной кнопки после расчёта | Калькуляторы услуг и решений |
| 2 | `service_contact` | Переход к контактам из CTA услуги | Каталог услуг, услуга, группа, направление; заказ услуги на главной |
| 3 | `solution_contact` | Переход к контактам из CTA решения | Каталог решений и все CTA страницы решения: оффер, демо-блок, финальный CTA |
| 4 | `home_contact` | Переход к контактам с главной страницы | Финальный CTA главной |
| 5 | `case_contact` | Переход к контактам из CTA кейса | Каталог кейсов и страница кейса |
| 6 | `investor_contact` | Переход к контактам по инвестиционному предложению | Hero и финальный CTA страницы инвесторам |
| 7 | `content_contact` | Переход к контактам из редакционного блока | Лента новостей, статья и CTA пустого состояния |
| 8 | `Автоцель: клик по email` (ID `565294184`) | Клик по адресу `mailto:`; уже есть в счётчике, отдельную цель не создавать | Страница контактов |
| 9 | `showcase_contact` | Переход к контактам из CTA после демо или баннера | Демо и баннеры `VideoShowcase` |
| 10 | `ctf_game_completed` | Фактическое завершение CTF-игры | `public/games/ctf-kids/index.html` отправляет событие после завершения всех уроков; цель отдельна от B2B-конверсий |

`ru` и `en` используют одинаковые ID. Язык и исходный маршрут следует
передавать параметрами события; для объединённых целей также передавать
`placement`, чтобы различать hero, оффер и финальный CTA без создания новых
целей. В параметрах не передавать содержимое калькулятора и персональные
данные.

## Покрытие страниц

| Тип страницы | Цели |
| --- | --- |
| Главная | `home_contact`; `service_contact` для CTA заказа услуги; `showcase_demo` для действий видеовитрины |
| Решения: каталог и детали | `solution_contact`; `calculator_contact`; `showcase_demo` там, где есть демо |
| Услуги: каталог, услуга, группа, направление | `service_contact`; `calculator_contact` там, где есть калькулятор |
| Кейсы: каталог и детали | `case_contact` |
| Инвесторам | `investor_contact` |
| Новости: каталог, статья, пустое состояние | `content_contact` |
| Контакты | `contact_email` |
| Игры | `ctf_game_completed` после подключения эмиттера в приложении CTF; открытие демо само по себе не считать завершением |
| Команда, 404 и редирект `/` | Отдельную конверсионную цель не заводить: на текущих страницах нет самостоятельного целевого действия; просмотры и навигация доступны в обычных отчётах Метрики |

## Правила реализации

1. Свести существующие CTA-ID к восьми группам CTA из таблицы; сохранить
   `page`, `lang` и добавить `placement` в параметры `reachGoal`.
2. Для калькулятора считать основной клик отдельной целью; вторичную кнопку
   «контакты» не отправлять как событие конверсии. Оставить переход на `/contacts`.
3. Добавить событие на фактический клик по `mailto:`. Не дублировать его
   автоцелью Метрики в бизнес-отчёте.
4. Переименовать смысл `showcase_demo` в `showcase_contact`: сейчас цель
   срабатывает на CTA к контактам из демо-блока или баннера, а не на открытии
   или запуске демо.
5. Сохранить CTF как отдельную продуктовую цель, не включать её в B2B-конверсию;
   игра в `public/games/ctf-kids/index.html` отправляет событие после завершения
   всех уроков.
6. Не заводить цели на просмотры страниц, прокрутку, переходы по меню и
   открытие карточек: это поведенческие события, доступные в отчётах, и они
   размывают список бизнес-конверсий.
7. Через 4–6 недель после публикации сравнить цели по количеству и доле
   переходов в контакт, затем пересмотреть приоритеты по данным.

## Отличия от текущей реализации

Текущий код хранит 22 уникальные CTA-точки плюс CTF; каждая CTA-точка
объявлена отдельной целью. Это даёт детальную атрибуцию размещения, но
раздувает каталог целей и усложняет сопоставимые отчёты между страницами.
Новая схема оставляет восемь CTA-целей, использует существующую автоцель email
и сохраняет CTF; детализация переносится в параметры события. Итого — десять
целей, из которых две уже существуют в счётчике.

В счётчике уже созданы два события, совпадающие с текущей разметкой сайта:
`calculator_primary` (ID `707606179`) и `solution_detail_offer` (ID `707606192`).
Это первые две высокоинтентные точки; их условия — точное совпадение с event ID.

На странице контактов email уже покрыт автоцелью счётчика, но не размечен
собственным `data-ym-goal`. На маршрутах
команды, 404 и корневого редиректа новых
конверсионных целей нет. Изменения схемы и счётчика следует выполнять после
согласования плана; существующие цели Метрики автоматически не удалять.

## Фактическая настройка (29 ноября 2026)

В счётчике 109615934 настроены все десять целевых действий из списка. Существующие точечные цели переименованы и расширены до групп событий там, где это предусмотрено планом:

| Цель | ID Метрики | Условие |
| --- | ---: | --- |
| `calculator_contact` | 707606179 | содержит `calculator_` |
| `service_contact` | 707620484 | содержит `service` |
| `solution_contact` | 707606192 | содержит `solution` |
| `home_contact` | 707620497 | точное совпадение `home_footer_cta` |
| `case_contact` | 707620504 | содержит `case` |
| `investor_contact` | 707620511 | содержит `investor` |
| `content_contact` | 707620516 | содержит `news` |
| `showcase_contact` | 707620525 | содержит `showcase` |
| `Автоцель: клик по email` | 565294184 | автоцель Метрики |
| `CTF игра пройдена` | 691733248 | точное событие `ctf_game_completed` (условие счётчика: содержит) |

Список проверен повторным чтением через MCP Метрики. Групповые условия покрывают существующие event ID, а детали по конкретной странице и языку остаются в параметрах события. Это цели кликов по CTA и переходов; они не означают подтверждённую отправку заявки. Для измерения заявки нужна отдельная фиксация успешной отправки.

## Verification update (2026-12-08)

Read-only inspection of counter `109615934` confirms the configured ten-goal plan is already present: eight grouped CTA action goals, the automatic email-click goal, and the CTF completion goal. Their conditions match the grouped definitions below, including the exact `home_footer_cta` target. The site has 21 tracked CTA event identifiers plus the separate CTF event; those event identifiers are placement detail, not separate Metrica goals. The earlier comparison against 23 exact registered conditions was the wrong acceptance check for this grouped plan. No goal was created during this inspection.

For 2026-11-08 through 2026-12-08, filtered to non-robot visits, the counter reports 67 visits. All 10 registered goals had zero reaches in that period. The result is exact (not sampled), but this small sample does not prove that the click handler fails or that there is no contact intent; it only means no registered goal was observed in those visits.

The connected Yandex Metrica MCP is authenticated for reads and goal listing. The local process environment lacks `YANDEX_METRIKA_OAUTH_TOKEN`, which is needed only if the repository apply script must perform a write. No write is needed for the current counter because its ten active goals already match this plan. Login AI now maps its 21 tracked CTA event identifiers to the eight grouped goals and sends the source event identifier as `placement`, with the current `page` and `lang` parameters. The calculator's secondary contacts link no longer emits a conversion event. The CTF completion emitter already exists in `public/games/ctf-kids/index.html`; its target remains separate. Remaining verification: run one controlled CTA event through the deployed or test site and confirm the intended goal reach and event parameters.
