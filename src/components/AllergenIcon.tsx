import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import type { AllergenId } from '../domain/allergens';

/**
 * Proste ikony konturowe (24×24) dla 14 alergenów z rozporządzenia 1169/2011.
 * Ikony są dekoracyjne – nazwa alergenu zawsze występuje obok jako tekst.
 */
const ICONS: Record<AllergenId, (c: string) => React.ReactNode> = {
  gluten: () => (
    <Path d="M12 21V8M12 8c-2-1-3-3-3-5 2 0 3 1.5 3 3M12 8c2-1 3-3 3-5-2 0-3 1.5-3 3M12 13c-2-1-3.5-2.5-3.5-4.5 2 0 3.5 1.5 3.5 3M12 13c2-1 3.5-2.5 3.5-4.5-2 0-3.5 1.5-3.5 3M12 18c-2-1-3.5-2.5-3.5-4.5 2 0 3.5 1.5 3.5 3M12 18c2-1 3.5-2.5 3.5-4.5-2 0-3.5 1.5-3.5 3" />
  ),
  crustaceans: () => (
    <Path d="M6 15c0-5 3.5-9 8.5-9 2.5 0 4.5 1.6 4.5 3.6S17.3 13 15 13h-3M6 15c1 2.5 3.2 4 6 4M8.5 19.5 7 21M12 19l-.5 2M6 15l-2.5 1M19 7.5l2-1.5" />
  ),
  eggs: () => <Path d="M12 3c-3.6 0-6.5 5.2-6.5 9.5a6.5 6.5 0 0 0 13 0C18.5 8.2 15.6 3 12 3z" />,
  fish: (c) => (
    <>
      <Path d="M3 12c3-4 6.8-6 10.5-6 3.2 0 5.6 3 7.5 6-1.9 3-4.3 6-7.5 6C9.8 18 6 16 3 12zM3 12 1.5 8.5M3 12l-1.5 3.5" />
      <Circle cx="16" cy="11" r="1" fill={c} />
    </>
  ),
  peanuts: () => (
    <Path d="M9 4C6 4 4 6.5 4 9.5c0 2 1 3.2 1 5S4 17 4 18.5C4 20 5.5 21 7.5 21c3 0 4.5-2.5 4.5-5.5 0-1.6 1-2.5 2.5-3.5C17 10.5 20 9 20 6.5 20 4.5 18.5 3 16.5 3 14 3 13 5 11 5c-.7 0-1.3-1-2-1z" />
  ),
  soybeans: () => (
    <>
      <Path d="M4.5 19.5c-1-6.5 3.5-15 15-15 1 6.5-3.5 15-15 15z" />
      <Circle cx="9" cy="15" r="1.6" />
      <Circle cx="12" cy="12" r="1.6" />
      <Circle cx="15" cy="9" r="1.6" />
    </>
  ),
  milk: () => <Path d="M8 3h8M9 3v3L7 10v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V10l-2-4V3M7 13h10" />,
  nuts: () => <Path d="M12 8c-4 0-7 2.8-7 6.5a7 7 0 0 0 14 0C19 10.8 16 8 12 8zM7.5 9.2C8.5 6.5 10 5 12 5s3.5 1.5 4.5 4.2M12 5V3" />,
  celery: () => (
    <Path d="M9 21V10M12 21V8M15 21V10M9 10C7 9 6 7 7 5c2 0 3 2 2 5M15 10c2-1 3-3 2-5-2 0-3 2-2 5M12 8c-1-2-1-4 0-5 1 1 1 3 0 5" />
  ),
  mustard: (c) => (
    <>
      <Path d="M10 3h4v3l2.5 3.5V20a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V9.5L10 6z" />
      <Circle cx="10.5" cy="14" r="1" fill={c} />
      <Circle cx="13.5" cy="16.5" r="1" fill={c} />
      <Circle cx="13" cy="12" r="1" fill={c} />
    </>
  ),
  sesame: () => (
    <>
      <Ellipse cx="8" cy="9" rx="2.2" ry="3.6" transform="rotate(-25 8 9)" />
      <Ellipse cx="16" cy="9" rx="2.2" ry="3.6" transform="rotate(25 16 9)" />
      <Ellipse cx="12" cy="16.5" rx="2.2" ry="3.6" />
    </>
  ),
  sulphites: () => <Path d="M7.5 3h9l-.8 6.5a3.7 3.7 0 0 1-7.4 0zM12 13v7M8 21h8M8 7h8" />,
  lupin: () => (
    <>
      <Path d="M12 21V12" />
      <Circle cx="12" cy="4.5" r="1.5" />
      <Circle cx="10" cy="8" r="1.7" />
      <Circle cx="14" cy="8" r="1.7" />
      <Circle cx="12" cy="11" r="1.7" />
      <Path d="M12 17c-2 0-4-1.2-5-3M12 17c2 0 4-1.2 5-3" />
    </>
  ),
  molluscs: () => <Path d="M3.5 18C3.5 11 7.4 5.5 12 5.5S20.5 11 20.5 18zM12 5.5V18M8 7.5 9.8 18M16 7.5 14.2 18M3 18h18" />,
};

export function AllergenIcon({ id, size = 22, color }: { id: AllergenId; size?: number; color: string }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={`allergen-icon-${id}`}
    >
      {ICONS[id](color)}
    </Svg>
  );
}
