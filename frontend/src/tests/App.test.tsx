import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from '../App';

test('renders Add Candidate link in navigation', () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  );
  const links = screen.getAllByRole('link', { name: /add candidate/i });
  expect(links.length).toBeGreaterThanOrEqual(1);
});
