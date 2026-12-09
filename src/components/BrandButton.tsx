import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'secondary' | 'quiet';

export const BrandButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; variant?: Variant }>(function BrandButton({ children, className = '', variant = 'primary', type = 'button', ...props }, ref) {
  return <button ref={ref} type={type} className={`brand-button brand-button-${variant} ${className}`} {...props}>{children}</button>;
});

export function BrandLink({ to, children, className = '', variant = 'primary', onClick, ariaLabel }: { to: string; children: ReactNode; className?: string; variant?: Variant; onClick?: () => void; ariaLabel?: string }) {
  return <Link to={to} onClick={onClick} aria-label={ariaLabel} className={`brand-button brand-button-${variant} ${className}`}>{children}</Link>;
}
