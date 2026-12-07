import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type M3eProps<T extends Record<string, unknown> = Record<string, unknown>> =
  DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & T;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'm3e-theme': M3eProps<{
        color?: string;
        scheme?: 'auto' | 'light' | 'dark';
        variant?: string;
        motion?: 'standard' | 'expressive';
        density?: string | number;
      }>;
      'm3e-app-bar': M3eProps<{
        size?: 'small' | 'medium' | 'large';
        centered?: boolean | string;
      }>;
      'm3e-button': M3eProps<{
        variant?: 'elevated' | 'filled' | 'tonal' | 'outlined' | 'text';
        size?: 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
        shape?: 'rounded' | 'square';
        href?: string;
        target?: string;
        rel?: string;
        download?: string;
        disabled?: boolean | string;
        selected?: boolean | string;
        toggle?: boolean | string;
        type?: 'button' | 'submit' | 'reset';
      }>;
      'm3e-icon-button': M3eProps<{
        variant?: 'standard' | 'filled' | 'tonal' | 'outlined';
        size?: 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
        shape?: 'rounded' | 'square';
        disabled?: boolean | string;
        selected?: boolean | string;
        toggle?: boolean | string;
      }>;
      'm3e-icon': M3eProps<{
        name?: string;
      }>;
      'm3e-card': M3eProps<{
        variant?: 'elevated' | 'filled' | 'outlined';
        actionable?: boolean | string;
        href?: string;
      }>;
      'm3e-filter-chip': M3eProps<{
        value?: string;
        selected?: boolean | string;
        disabled?: boolean | string;
        variant?: string;
      }>;
      'm3e-heading': M3eProps<{
        variant?: 'display' | 'headline' | 'title' | 'label' | 'body';
        size?: 'small' | 'medium' | 'large';
        level?: '1' | '2' | '3' | '4' | '5' | '6' | number;
        emphasized?: boolean | string;
      }>;
      'm3e-divider': M3eProps<{
        vertical?: boolean | string;
        inset?: boolean | string;
      }>;
      'm3e-callout': M3eProps<{
        variant?: 'info' | 'warning' | 'error' | 'success';
        shape?: 'rounded' | 'square';
      }>;
      'm3e-shape': M3eProps<{
        name?: string;
      }>;
      'm3e-tooltip': M3eProps<{
        for?: string;
        position?: string;
      }>;
      'm3e-button-group': M3eProps<{
        variant?: 'standard' | 'connected';
        size?: 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
      }>;
    }
  }
}
