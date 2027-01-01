import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import type { FormField, UIAction } from './types';
import './OtpWidget.css';

export type { FormField, UIAction };

interface OtpWidgetProps {
  uiAction: UIAction;
  onSubmit: (code: string) => Promise<boolean> | boolean | void;
  onSubmitted?: (value: string) => void;
  isLoading?: boolean;
}

export const OtpWidget: React.FC<OtpWidgetProps> = ({
  uiAction,
  onSubmit,
  onSubmitted,
  isLoading = false,
}) => {
  const widgetId = useId();
  const length = uiAction.length && uiAction.length > 0 ? uiAction.length : 6;
  const [digits, setDigits] = useState<string[]>(() => {
    if (uiAction.submittedValue) {
      const chars = uiAction.submittedValue.split('');
      return Array.from({ length }, (_, i) => chars[i] || '');
    }
    return Array(length).fill('');
  });

  const [isPending, setIsPending] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(Boolean(uiAction.submitted));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first digit box on mount when active
  useEffect(() => {
    if (!isSubmitted && !uiAction.submitted) {
      const timer = window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [isSubmitted, uiAction.submitted]);

  const triggerSubmit = async (code: string) => {
    if (code.length !== length || isSubmitted || isPending) return;

    setIsPending(true);
    try {
      const result = await onSubmit(code);
      if (result !== false) {
        setIsSubmitted(true);
        onSubmitted?.(code);
      } else {
        setIsSubmitted(false);
      }
    } catch {
      setIsSubmitted(false);
    } finally {
      setIsPending(false);
    }
  };

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (isSubmitted || isLoading || isPending) return;
    const val = e.target.value.replace(/\D/g, '');

    if (!val) {
      const updated = [...digits];
      updated[index] = '';
      setDigits(updated);
      return;
    }

    const char = val.slice(-1);
    const updated = [...digits];
    updated[index] = char;
    setDigits(updated);

    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    const fullCode = updated.join('');
    if (fullCode.length === length && updated.every((d) => d !== '')) {
      void triggerSubmit(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isSubmitted || isLoading || isPending) return;

    if (e.key === 'Backspace') {
      if (digits[index]) {
        const updated = [...digits];
        updated[index] = '';
        setDigits(updated);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        const updated = [...digits];
        updated[index - 1] = '';
        setDigits(updated);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'Enter') {
      const code = digits.join('');
      if (code.length === length) {
        void triggerSubmit(code);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (isSubmitted || isLoading || isPending) return;
    e.preventDefault();

    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;

    const updated = Array.from({ length }, (_, i) => pasted[i] || '');
    setDigits(updated);

    const nextEmptyIndex = updated.findIndex((d) => d === '');
    if (nextEmptyIndex !== -1) {
      inputRefs.current[nextEmptyIndex]?.focus();
    } else {
      inputRefs.current[length - 1]?.focus();
    }

    if (pasted.length === length) {
      void triggerSubmit(pasted);
    }
  };

  const handleManualSubmit = () => {
    const code = digits.join('');
    if (code.length === length) {
      void triggerSubmit(code);
    }
  };

  const isFull = digits.every((d) => d !== '') && digits.join('').length === length;

  return (
    <div
      className={`otp-widget-card ${isSubmitted ? 'is-confirmed' : ''}`}
      role="group"
      aria-labelledby={`${widgetId}-title`}
    >
      <div className="otp-widget-header">
        <div className="otp-widget-icon-wrap" aria-hidden="true">
          {isSubmitted ? (
            <CheckCircle2 size={16} className="otp-icon-confirmed" />
          ) : (
            <ShieldCheck size={16} className="otp-icon-shield" />
          )}
        </div>
        <div className="otp-widget-titles">
          <h4 id={`${widgetId}-title`} className="otp-widget-title">
            {uiAction.title || 'Enter 6-Digit Verification Code'}
          </h4>
          <p className="otp-widget-desc">
            {uiAction.description ||
              (uiAction.email
                ? `Please enter the 6-digit code sent to ${uiAction.email}`
                : 'Enter the verification code to confirm your request')}
          </p>
        </div>
      </div>

      <div className="otp-boxes-row" onPaste={handlePaste}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            disabled={isSubmitted || isLoading || isPending}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={`otp-digit-input ${digit ? 'has-value' : ''} ${
              isSubmitted ? 'is-locked' : ''
            }`}
            aria-label={`Digit ${index + 1} of ${length}`}
          />
        ))}
      </div>

      <div className="otp-widget-footer">
        {isSubmitted ? (
          <div className="otp-submitted-badge">
            <CheckCircle2 size={13} aria-hidden="true" />
            <span>Code Submitted ({digits.join('')})</span>
          </div>
        ) : (
          <div className="otp-action-row">
            <span className="otp-auto-hint">Auto-submits on digit {length}</span>
            <button
              type="button"
              onClick={handleManualSubmit}
              disabled={!isFull || isLoading || isPending}
              className="otp-submit-btn"
              aria-label="Verify Code"
            >
              {isLoading || isPending ? (
                <>
                  <Loader2 size={13} className="spin-icon" aria-hidden="true" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Verify</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
