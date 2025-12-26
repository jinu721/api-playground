import React from 'react';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  size?: 'small' | 'medium' | 'large';
  error?: boolean;
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: 'small' | 'medium' | 'large';
  error?: boolean;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  size?: 'small' | 'medium' | 'large';
  error?: boolean;
  children: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  size = 'medium',
  error = false,
  className = '',
  ...props
}) => {
  const classes = [
    styles.input,
    styles[size],
    error && styles.error,
    className,
  ].filter(Boolean).join(' ');

  return <input className={classes} {...props} />;
};

export const Textarea: React.FC<TextareaProps> = ({
  size = 'medium',
  error = false,
  className = '',
  ...props
}) => {
  const classes = [
    styles.input,
    styles.textarea,
    styles[size],
    error && styles.error,
    className,
  ].filter(Boolean).join(' ');

  return <textarea className={classes} {...props} />;
};

export const Select: React.FC<SelectProps> = ({
  size = 'medium',
  error = false,
  className = '',
  children,
  ...props
}) => {
  const classes = [
    styles.input,
    styles.select,
    styles[size],
    error && styles.error,
    className,
  ].filter(Boolean).join(' ');

  return (
    <select className={classes} {...props}>
      {children}
    </select>
  );
};