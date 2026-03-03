import type { ExperimentDefinition } from '@/experiments/contracts';
import { LogoAnimationCSS } from './LogoAnimationCSS';
import { LogoAnimationWAAPI } from './LogoAnimationWAAPI';

/**
 * Experiment: Spaarke Logo Animation
 *
 * Animated reveal of the Spaarke brand logo with laser sweep,
 * dot pulse, blue flare, wordmark reveal, and tagline letter pop.
 *
 * Variant A: Pure CSS keyframes + JS span generation
 * Variant B: Web Animations API (programmatic timeline, GSAP-style)
 */
const experiment: ExperimentDefinition = {
  id: 'spaarke-logo-animation',
  name: 'Logo Animation',
  description:
    'Laser strikes blue material, beams emanate on impact, handwritten stroke-draw wordmark, tagline letter pop.',
  created: '2026-03-03',
  status: 'Draft',
  type: 'Component',
  variants: [
    {
      id: 'css-keyframes',
      name: 'CSS Keyframes + JS Spans',
      Component: LogoAnimationCSS,
    },
    {
      id: 'web-animations-api',
      name: 'Web Animations API (GSAP-style)',
      Component: LogoAnimationWAAPI,
    },
  ],
  notes:
    'Variant B uses the native Web Animations API as a zero-dependency alternative to GSAP. Both produce identical visual output.',
};

export default experiment;
