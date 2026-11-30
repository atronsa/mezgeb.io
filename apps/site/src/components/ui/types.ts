import type { IconName } from './icons';

/** One cell of a FeatureGrid. */
export interface Feature {
  icon: IconName;
  title: string;
  body: string;
  /** Small mono line at the bottom, e.g. the invariants it relies on. */
  meta?: string;
  href?: string;
}
