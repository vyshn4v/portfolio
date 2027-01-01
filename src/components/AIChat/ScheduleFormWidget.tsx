import React, { useId, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  User,
} from 'lucide-react';
import type { FormField, UIAction } from './types';
import './ScheduleFormWidget.css';

const BASE_FIELDS: FormField[] = [
  { name: 'name', type: 'text', label: 'Full Name', required: true, placeholder: 'e.g. Alex Rivera' },
  { name: 'email', type: 'email', label: 'Email Address', required: true, placeholder: 'e.g. alex@example.com' },
  { name: 'phone', type: 'tel', label: 'Phone Number', required: false, placeholder: 'e.g. +91 98765 43210' },
  {
    name: 'reason',
    type: 'textarea',
    label: 'Reason for Meeting',
    required: false,
    placeholder: 'e.g. Project inquiry, consulting, full-stack AI collaboration...',
  },
];

const AUTOCOMPLETE_MAP: Record<string, string> = {
  name: 'name',
  email: 'email',
  phone: 'tel',
};

interface ScheduleFormWidgetProps {
  uiAction: UIAction;
  onSubmit: (formattedMessage: string) => Promise<boolean> | boolean | void;
  onSubmitted?: (summary: string) => void;
  isLoading?: boolean;
}

export const ScheduleFormWidget: React.FC<ScheduleFormWidgetProps> = ({
  uiAction,
  onSubmit,
  onSubmitted,
  isLoading = false,
}) => {
  const formId = useId();

  const fields = useMemo(() => {
    const map = new Map<string, FormField>();
    BASE_FIELDS.forEach((f) => map.set(f.name, f));
    if (uiAction.fields && uiAction.fields.length > 0) {
      uiAction.fields.forEach((f) => {
        const existing = map.get(f.name);
        map.set(f.name, { ...existing, ...f });
      });
    }
    return Array.from(map.values());
  }, [uiAction.fields]);

  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    fields.forEach((f) => {
      initial[f.name] = '';
    });
    return initial;
  });

  const [isPending, setIsPending] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(Boolean(uiAction.submitted));
  const [validationError, setValidationError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<string | null>(null);

  const handleChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) {
      setValidationError(null);
      setInvalidField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitted || isLoading || isPending) return;

    for (const f of fields) {
      const val = (formData[f.name] || '').trim();
      if (f.required && !val) {
        setValidationError(`Please enter your ${f.label || f.name}.`);
        setInvalidField(f.name);
        return;
      }
      if (f.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        setValidationError('Please enter a valid email address.');
        setInvalidField(f.name);
        return;
      }
    }

    const nameVal = (formData['name'] || '').trim();
    const emailVal = (formData['email'] || '').trim();
    const phoneVal = (formData['phone'] || '').trim();
    const reasonVal = (formData['reason'] || '').trim();

    let messageText = `My name is ${nameVal} and my email is ${emailVal}`;
    if (phoneVal) messageText += `, phone: ${phoneVal}`;
    if (reasonVal) messageText += `. Reason for meeting: ${reasonVal}`;

    const standardFields = new Set(['name', 'email', 'phone', 'reason']);
    const extraParts: string[] = [];
    fields.forEach((f) => {
      if (!standardFields.has(f.name)) {
        const val = (formData[f.name] || '').trim();
        if (val) {
          extraParts.push(`${f.label || f.name}: ${val}`);
        }
      }
    });

    if (extraParts.length > 0) {
      messageText += (messageText ? '. ' : '') + extraParts.join(', ');
    }

    setIsPending(true);
    try {
      const result = await onSubmit(messageText);
      if (result !== false) {
        setIsSubmitted(true);
        onSubmitted?.(`${nameVal} (${emailVal})`);
      } else {
        setIsSubmitted(false);
      }
    } catch {
      setIsSubmitted(false);
    } finally {
      setIsPending(false);
    }
  };

  const renderFieldIcon = (fieldName: string) => {
    switch (fieldName) {
      case 'email':
        return <Mail size={14} className="field-prefix-icon" aria-hidden="true" />;
      case 'phone':
        return <Phone size={14} className="field-prefix-icon" aria-hidden="true" />;
      case 'reason':
        return (
          <MessageSquare
            size={14}
            className="field-prefix-icon field-prefix-textarea"
            aria-hidden="true"
          />
        );
      default:
        return <User size={14} className="field-prefix-icon" aria-hidden="true" />;
    }
  };

  const errorId = `${formId}-error`;

  return (
    <div
      className={`schedule-form-card ${isSubmitted ? 'is-confirmed' : ''}`}
      role="group"
      aria-labelledby={`${formId}-title`}
    >
      <div className="schedule-form-header">
        <div className="schedule-form-icon-wrap" aria-hidden="true">
          {isSubmitted ? (
            <CheckCircle2 size={16} className="schedule-icon-confirmed" />
          ) : (
            <Calendar size={16} className="schedule-icon-calendar" />
          )}
        </div>
        <div className="schedule-form-titles">
          <h4 id={`${formId}-title`} className="schedule-form-title">
            {uiAction.title || 'Schedule a Meeting with Vyshnav'}
          </h4>
          <p className="schedule-form-desc">
            {uiAction.description ||
              'Enter your details below to request a meeting. A verification code will be sent to your email.'}
          </p>
        </div>
      </div>

      {isSubmitted ? (
        <div className="schedule-submitted-badge">
          <CheckCircle2 size={13} aria-hidden="true" />
          <span>Details Submitted ({uiAction.submittedValue || formData['email']})</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="schedule-form-body" noValidate>
          <div className="schedule-fields-grid">
            {fields.map((field) => {
              const fieldInputId = `${formId}-${field.name}`;
              const isInvalid = invalidField === field.name;

              return (
                <div key={field.name} className="schedule-field-group">
                  <label htmlFor={fieldInputId} className="schedule-field-label">
                    {field.label || field.name}
                    {field.required && (
                      <span className="required-star" aria-hidden="true">
                        *
                      </span>
                    )}
                  </label>
                  <div className="schedule-input-wrapper">
                    {renderFieldIcon(field.name)}
                    {field.type === 'textarea' || field.name === 'reason' ? (
                      <textarea
                        id={fieldInputId}
                        rows={2}
                        value={formData[field.name] || ''}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        placeholder={field.placeholder || `Enter ${field.label || field.name}`}
                        disabled={isLoading || isSubmitted || isPending}
                        aria-invalid={isInvalid || undefined}
                        aria-describedby={isInvalid ? errorId : undefined}
                        className="schedule-field-textarea"
                      />
                    ) : (
                      <input
                        id={fieldInputId}
                        type={field.type || 'text'}
                        value={formData[field.name] || ''}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        placeholder={field.placeholder || `Enter ${field.label || field.name}`}
                        disabled={isLoading || isSubmitted || isPending}
                        required={field.required}
                        autoComplete={AUTOCOMPLETE_MAP[field.name]}
                        aria-invalid={isInvalid || undefined}
                        aria-describedby={isInvalid ? errorId : undefined}
                        className="schedule-field-input"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {validationError && (
            <div id={errorId} className="schedule-validation-error" role="alert">
              {validationError}
            </div>
          )}

          <div className="schedule-form-footer">
            <span className="schedule-hint">Vyshnav responds within 24 hours</span>
            <button
              type="submit"
              disabled={isLoading || isSubmitted || isPending}
              className="schedule-submit-btn"
            >
              {isPending ? (
                <>
                  <Loader2 size={13} className="spin-icon" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
