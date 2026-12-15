import { Icon, type IconProps } from './icon';
export const getIcon = (icon: IconProps) => typeof icon === 'string' ? Icon[icon] : icon;
