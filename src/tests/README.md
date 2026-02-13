# ON1ON.Live Test Suite

Comprehensive automated testing for the ON1ON.Live platform.

## Test Structure

```
src/tests/
├── setup.ts                      # Test environment setup
├── README.md                     # This file
├── mocks/                        # Mock implementations
│   ├── supabase.ts              # Supabase client mocks
│   └── stripe.ts                # Stripe client mocks
├── utils/                        # Test utilities
│   └── test-utils.tsx           # Custom render & helpers
├── integration/                  # Integration tests
│   ├── auth.integration.test.ts
│   └── database.integration.test.ts
├── flows/                        # User flow tests
│   └── auth-flow.test.tsx
└── routeValidation.test.ts      # Route validation tests

src/components/__tests__/         # Component tests
src/hooks/__tests__/              # Custom hook tests
src/lib/validations/__tests__/    # Validation schema tests
```

## Running Tests

```bash
# Run all tests once
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Categories

### 1. Component Tests
Tests for React components ensuring proper rendering, interactions, and accessibility.

**Location**: `src/components/__tests__/`

**Coverage**:
- Button component (variants, sizes, loading, disabled states)
- Modal component (open/close, accessibility, keyboard navigation)
- Toast notifications (auto-dismiss, types, positioning)

**Example**:
```typescript
it('renders button with correct variant', () => {
  render(<Button variant="primary">Click Me</Button>);
  expect(screen.getByRole('button')).toHaveClass('from-[#00FF88]');
});
```

### 2. Hook Tests
Tests for custom React hooks.

**Location**: `src/hooks/__tests__/`

**Coverage**:
- useAuth (authentication state, sign in/out)
- useToast (toast queue management, auto-dismiss)
- useSubscription (subscription status, tier info)

**Example**:
```typescript
it('loads user session on mount', async () => {
  const { result } = renderHook(() => useAuth());
  await waitFor(() => {
    expect(result.current.user).toEqual(mockUser);
  });
});
```

### 3. Validation Tests
Tests for Zod validation schemas.

**Location**: `src/lib/validations/__tests__/`

**Coverage**:
- Login schema (email, password validation)
- Signup schema (email, password, truck name)
- Password reset schema
- Update password schema (matching passwords)
- Onboarding schema (optional fields, URLs)

**Example**:
```typescript
it('rejects invalid email format', () => {
  const result = loginSchema.safeParse({
    email: 'invalid-email',
    password: 'password123'
  });
  expect(result.success).toBe(false);
});
```

### 4. Integration Tests
Tests for API and database interactions.

**Location**: `src/tests/integration/`

**Coverage**:
- Authentication flows (signup, login, OAuth, password reset)
- Database operations (CRUD for profiles, scans, subscriptions)
- Row Level Security (RLS) enforcement
- Error handling (connection errors, constraints)

**Example**:
```typescript
it('creates user profile on signup', async () => {
  const result = await supabase
    .from('user_profiles')
    .insert(profileData);
  expect(result.error).toBeNull();
});
```

### 5. Flow Tests
End-to-end user flow tests.

**Location**: `src/tests/flows/`

**Coverage**:
- Complete signup flow
- Complete login flow
- Google OAuth flow
- Password reset flow
- Navigation between auth pages
- Session persistence

**Example**:
```typescript
it('completes full signup flow', async () => {
  render(<SignUp />);
  fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
  fireEvent.change(passwordInput, { target: { value: 'password123' } });
  fireEvent.click(submitButton);
  await waitFor(() => {
    expect(mockSupabaseClient.auth.signUp).toHaveBeenCalled();
  });
});
```

### 6. Route Tests
Validation of application routes.

**Location**: `src/tests/routeValidation.test.ts`

**Coverage**:
- Public routes (/, /login, /signup, /pricing)
- Authenticated routes (/dashboard, /my-reports, /settings)
- Test routes (dev-only)
- Route format validation
- No duplicate routes

## Test Utilities

### Custom Render
Renders components with all necessary providers.

```typescript
import { render } from '../tests/utils/test-utils';

render(<MyComponent />);
```

### Mocks
Pre-configured mocks for Supabase and Stripe.

```typescript
import { mockSupabaseClient, mockUser } from '../tests/mocks/supabase';
```

### Helpers
```typescript
createMockFile(name, size, type)      // Create mock file
createMockImage(width, height)        // Create mock image
waitForLoadingToFinish()              // Wait for async operations
```

## Coverage Goals

### Current Coverage
- Components: 80%+ target
- Hooks: 90%+ target
- Utilities: 90%+ target
- Integration: 70%+ target

### View Coverage Report
```bash
npm run test:coverage
```

Coverage report is generated in `coverage/` directory:
- `coverage/index.html` - Interactive HTML report
- `coverage/coverage-summary.json` - JSON summary

## Writing Tests

### Best Practices

1. **Arrange, Act, Assert**
```typescript
it('does something', () => {
  // Arrange: Set up test data
  const data = { value: 123 };

  // Act: Perform action
  const result = myFunction(data);

  // Assert: Verify result
  expect(result).toBe(246);
});
```

2. **Test User Behavior, Not Implementation**
```typescript
// Good: Test what user sees
expect(screen.getByText('Success!')).toBeInTheDocument();

// Avoid: Test internal state
expect(component.state.success).toBe(true);
```

3. **Use Descriptive Test Names**
```typescript
// Good
it('shows error message when email is invalid')

// Bad
it('test email validation')
```

4. **Test Edge Cases**
- Empty inputs
- Maximum values
- Invalid data types
- Network errors
- Rate limiting

5. **Clean Up After Tests**
```typescript
afterEach(() => {
  vi.clearAllMocks();
  cleanup();
});
```

## Accessibility Testing

All component tests include accessibility checks:
- ARIA attributes
- Keyboard navigation
- Focus management
- Screen reader compatibility
- Color contrast (manual verification)

## Debugging Tests

### Run Single Test File
```bash
npm run test -- Button.test.tsx
```

### Run Tests Matching Pattern
```bash
npm run test -- --grep "authentication"
```

### Debug in VS Code
Add breakpoint and run "Debug: JavaScript Debug Terminal"

### Verbose Output
```bash
npm run test -- --reporter=verbose
```

## CI/CD Integration

Tests run automatically on:
- Every pull request
- Before deployment
- On push to main branch

See `.github/workflows/` for CI configuration.

## Troubleshooting

### Tests Timing Out
Increase timeout in test:
```typescript
it('slow test', async () => {
  // ...
}, 10000); // 10 second timeout
```

### Mock Not Working
Ensure mock is imported before component:
```typescript
vi.mock('../../lib/supabase', () => ({ ... }));
import Component from '../Component';
```

### Memory Leaks
Clean up timers and subscriptions:
```typescript
afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});
```

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Contributing

When adding new features:
1. Write tests first (TDD)
2. Ensure all tests pass
3. Maintain >80% coverage
4. Add tests to appropriate directory
5. Update this README if needed

## Test Maintenance

- Review and update tests quarterly
- Remove obsolete tests
- Refactor brittle tests
- Keep mocks in sync with APIs
- Update snapshots when UI changes intentionally
