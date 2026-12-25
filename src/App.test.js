import { render, screen } from '@testing-library/react';
import App from './App';

// react-markdown v10 is ESM-only; Jest (react-scripts 5) won't transform
// node_modules, so stub it for tests only.
jest.mock('react-markdown', () => ({
  __esModule: true,
  default: ({ children }) => <>{children}</>,
}));

test('renders the portfolio sections', () => {
  render(<App />);
  expect(screen.getByText('Work experience')).toBeInTheDocument();
  expect(screen.getByText('My Projects')).toBeInTheDocument();
  expect(screen.getByText('My Blogs')).toBeInTheDocument();
});
