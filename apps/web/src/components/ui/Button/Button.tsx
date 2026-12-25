import type { ButtonHTMLAttributes } from 'react';

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  variant?: 'primary' | 'secondary' | 'tonal' | 'elevated' | 'text' | 'text-neutral' | 'icon';
  destructive?: boolean;
};

function Button({ variant = 'primary', destructive = false, type = 'button', children, ...props }: ButtonProps) {
  return (
    <button className={`button button-${variant}${destructive ? ' button-destructive' : ''}`} type={type} {...props}>
      {children}
    </button>
  );
}

export default Button;
