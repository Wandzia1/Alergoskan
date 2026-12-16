import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

type IconProps = { size?: number; color: string; strokeWidth?: number };

function Base({ size = 22, color, strokeWidth = 2, children }: IconProps & { children: React.ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {children}
    </Svg>
  );
}

export const ScanIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9v6M12 9v6M16 9v6" />
  </Base>
);
export const HistoryIcon = (p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="M12 7.5V12l3 2" />
  </Base>
);
export const ProfileIcon = (p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="8.5" r="3.8" />
    <Path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5" />
  </Base>
);
export const ArrowRightIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);
export const ChevronRightIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M9 5l7 7-7 7" />
  </Base>
);
export const CheckIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M5 12.5l4.5 4.5L19 7.5" />
  </Base>
);
export const CrossIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M6 6l12 12M18 6L6 18" />
  </Base>
);
export const AlertIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M12 4v10M12 19v.5" />
  </Base>
);
export const QuestionIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7V14M12 18.5v.5" />
  </Base>
);
export const LockIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
  </Base>
);
export const CameraIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
    <Circle cx="12" cy="13.5" r="3.5" />
  </Base>
);
export const ChevronLeftIcon = (p: IconProps) => (
  <Base {...p}>
    <Path d="M15 5l-7 7 7 7" />
  </Base>
);
