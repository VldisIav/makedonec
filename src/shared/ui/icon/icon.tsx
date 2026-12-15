import type { ComponentType, SVGProps } from 'react';
import { IconsDictionary } from './dictionary';
export type IconName = keyof typeof IconsDictionary;
export type CustomIconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type IconProps = IconName | ComponentType<CustomIconProps>;
function wrap(Component: ComponentType<SVGProps<SVGSVGElement>>) {
  return function SvgIcon({ size, width, height, ...props }: CustomIconProps) {
    return <Component aria-hidden="true" focusable="false" {...props} width={size ?? width ?? 24} height={size ?? height ?? 24} />;
  };
}
export const Icon = Object.fromEntries(
  (Object.keys(IconsDictionary) as IconName[]).map(name => [name, wrap(IconsDictionary[name])]),
) as Record<IconName, ComponentType<CustomIconProps>>;
