import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import App from '../App';

describe('TypeSeekho application', () => {
  it('renders the main learning heading', async () => {
    render(<App />);

    expect(
      await screen.findByRole(
        'heading',
        {
          name: /learn to type without looking down/i,
        },
        {
          timeout: 5000,
        },
      ),
    ).toBeInTheDocument();
  });
});
