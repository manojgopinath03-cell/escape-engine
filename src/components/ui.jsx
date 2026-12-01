// Small reusable controls: Segmented, Chip, Stepper, Field, EstTag.
import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';

export function Segmented({ id, label, value, options, onChange }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            className={active ? 'on' : ''}
            onClick={() => onChange(o.value)}
          >
            {active && (
              <motion.span
                layoutId={`${id}-highlight`}
                className="seg-hl"
                transition={{ type: 'spring', stiffness: 520, damping: 42 }}
              />
            )}
            {Icon && <Icon size={16} aria-hidden="true" />}
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Chip({ active, icon: Icon, children, onClick }) {
  return (
    <button type="button" className="chip" aria-pressed={active} onClick={onClick}>
      {Icon && <Icon size={15} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Stepper({ value, min = 1, max = 20, onChange, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function Field({ icon: Icon, label, htmlFor, className = '', children }) {
  const Label = htmlFor ? 'label' : 'span';
  return (
    <div className={`field ${className}`}>
      <Label className="f-label" htmlFor={htmlFor}>
        {Icon && <Icon size={15} aria-hidden="true" />}
        {label}
      </Label>
      {children}
    </div>
  );
}

export function EstTag() {
  return (
    <span className="tag est" title="A calculated estimate, not live data">
      Est.
    </span>
  );
}
