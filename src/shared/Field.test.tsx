import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Field } from './Field';

describe('Field', () => {
  it('labels the control and wires the hint as its description', () => {
    render(
      <Field
        inputId="dob"
        label="Date of birth"
        hint="You must be 18 to 70 years old"
        required
        message=""
      >
        <input type="date" />
      </Field>,
    );
    const input = screen.getByLabelText('Date of birth');
    expect(input).toHaveAttribute('id', 'dob');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(input).toHaveAccessibleDescription('You must be 18 to 70 years old');
  });

  it('announces the error and marks the control invalid', () => {
    render(
      <Field inputId="zip" label="ZIP code" required message="Enter a valid zip code">
        <input type="text" />
      </Field>,
    );
    const input = screen.getByLabelText('ZIP code');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Error: Enter a valid zip code');
  });

  it('marks optional fields', () => {
    render(
      <Field inputId="nick" label="Nickname" required={false} message="">
        <input type="text" />
      </Field>,
    );
    expect(screen.getByText('(optional)')).toBeInTheDocument();
    expect(screen.getByLabelText(/Nickname/)).not.toHaveAttribute('aria-required');
  });
});
