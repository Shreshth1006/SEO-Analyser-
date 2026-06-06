import React from 'react';
import './StepTracker.css';

export default function StepTracker({ steps, currentStep }) {
  return (
    <div className="step-tracker">
      {steps.map((s, i) => {
        const done = currentStep > s.id;
        const active = currentStep === s.id;
        return (
          <React.Fragment key={s.id}>
            <div className={`step ${done ? 'step--done' : ''} ${active ? 'step--active' : ''}`}>
              <div className="step-icon">
                {done ? '✓' : s.icon}
              </div>
              <span className="step-label">{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`step-connector ${currentStep > s.id ? 'step-connector--done' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
