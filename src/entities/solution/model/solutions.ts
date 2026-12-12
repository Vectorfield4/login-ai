/**
 * Типы решений. Все текстовые поля — ключи i18n (см. src/i18n/ru.ts и src/i18n/en.ts);
 * компоненты вызывают `t(solution.title)` и т.д. Новые поля добавляются в оба
 * словаря (ru/en) одновременно.
 */

import type { WithCalculator } from "@/shared/types/calculator";
import type {
  CtaItem,
  DeliverableItem,
  FaqItem,
  FitItem,
  PrecedentItem,
  PriceItem,
  PricePackage,
  ProcessItem,
  Publishable,
  SolutionShowcase,
} from "@/shared/types/content";
import type { WithRelevants } from "@/shared/types/relevants";

export interface SolutionFeature {
  title: string;
  text: string;
  bullets?: string[];
}

export interface SolutionCycleStep {
  title: string;
  text: string;
}

export interface SolutionTimelineStage {
  title: string;
  duration: string;
  scope: string;
  limit: string;
  start: string;
  packageLabel?: string;
}

export interface SolutionSection {
  title: string;
  items: string[];
  type: SolutionSectionType;
}

export type SolutionSectionType =
  | "impact"
  | "workflow"
  | "readiness"
  | "controls"
  | "scope"
  | "capability";

export interface Technology {
  title: string;
  text: string;
}

export interface BusinessCategory {
  title: string;
  text: string;
}

/**
 * Теги для фильтров на главной. Значения — i18n-ключи из пространств
 * `audiences.*` (для кого) и `technologies.*` (технология).
 */
export type SolutionTag = string;

export interface Solution extends WithRelevants, WithCalculator, Publishable {
  slug: string;
  navTitle: string;
  title: string;
  tagline: string;
  description: string;
  /**
   * Опциональная тематическая иллюстрация (URL ассета из src/assets,
   * импорт через Vite). Рендерится условно в карточке на главной и
   * в hero-секции страницы решения.
   */
  image?: string;
  /** Curated, published articles that explain this solution in more depth. */
  relatedArticles?: string[];
  features?: SolutionFeature[];
  cycleSteps?: SolutionCycleStep[];
  timelineStages?: SolutionTimelineStage[];
  sections?: SolutionSection[];
  /** Состав поставки: что клиент получает (карточки title+text). */
  deliverables?: DeliverableItem[];
  /** Конкретные ниши/сегменты, для которых решение подходит (i18n-ключи). */
  niches?: string[];
  technologies?: Technology[];
  referencesNote?: string;
  businessCategories?: BusinessCategory[];
  showcase?: SolutionShowcase;
  /** Фильтр «для кого»: ключи audiences.* */
  audiences: SolutionTag[];
  /** Фильтр «технология»: ключи technologies.* */
  tags: SolutionTag[];
  /** Порог цены «от N ₽» (равен пакету «Внедрение») */
  price?: PriceItem;
  /** Пакеты решения: Пилот, Внедрение, Платформа */
  packages?: PricePackage[];
  /** Шаги процесса «как мы работаем» */
  processSteps?: ProcessItem[];
  /** FAQ: вопросы и ответы */
  faqItems?: FaqItem[];
  /** Кому подходит / кому НЕ подходит */
  fitItems?: FitItem[];
  precedents?: PrecedentItem[];
  /** Контекстный CTA-баннер в середине страницы */
  ctaBanner?: CtaItem;
}
