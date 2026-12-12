import { createContext } from 'react';

/**
 * How a `Slider` draws its label: `label` (default), the label of a field; `section`, the heading of
 * a settings section, in the color of the headings around it (`Customizer`'s `sliders` variant).
 *
 * Internal to the package, not exported: a component that lays sliders out among its own headings
 * provides it, and a Slider used on its own keeps its look.
 */
export const SliderHeadingContext = createContext<'label' | 'section'>('label');
