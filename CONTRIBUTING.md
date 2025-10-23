# Contributing to SoundCloud Playlist Manager

First off, thank you for considering contributing to SoundCloud Playlist Manager! 🎉

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the behavior
- **Expected behavior** vs actual behavior
- **Screenshots** if applicable
- **Environment details** (OS, browser, Node version)

### Suggesting Enhancements

Enhancement suggestions are welcome! Please provide:

- **Clear use case** - why is this enhancement needed?
- **Proposed solution** - how should it work?
- **Alternative solutions** you've considered
- **Mockups or examples** if applicable

### Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Install dependencies**: `npm install`
3. **Make your changes** following our code style
4. **Test your changes** thoroughly
5. **Run linter**: `npm run lint`
6. **Run type check**: `npm run type-check`
7. **Commit with clear messages**
8. **Push to your fork** and submit a pull request

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/my-soundcloud.git

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your credentials

# Run development server
npm run dev
```

## Code Style Guidelines

- Use **TypeScript** for all new code
- Follow **functional programming** patterns
- Use **Tailwind CSS** for styling
- Write **descriptive variable names**
- Add **comments** for complex logic
- Keep **components small** and focused
- Use **async/await** over promises

### File Naming

- Components: `PascalCase.tsx`
- Utilities: `camelCase.ts`
- API routes: `route.ts`
- Pages: `page.tsx`

### Component Structure

```tsx
'use client' // if needed

import { ... } from '...'

interface ComponentProps {
  // Props
}

export default function Component({ props }: ComponentProps) {
  // Hooks
  // Handlers
  // Render
}
```

## Commit Messages

Use clear, descriptive commit messages:

- `feat: Add playlist export feature`
- `fix: Resolve token refresh issue`
- `docs: Update setup instructions`
- `style: Format code with prettier`
- `refactor: Simplify matching algorithm`
- `test: Add tests for auth flow`

## Testing

Before submitting:

1. Test all user flows manually
2. Check responsive design
3. Test on multiple browsers
4. Verify no console errors
5. Check network requests

## Architecture Guidelines

### API Routes

- Always check authentication
- Handle errors gracefully
- Return consistent JSON structure
- Use proper HTTP status codes

### State Management

- Use React hooks for local state
- LocalStorage for client-side persistence
- Session cookies for auth tokens

### Performance

- Minimize re-renders
- Use proper React.memo where needed
- Optimize images
- Lazy load components when appropriate

## Questions?

Feel free to open an issue with the `question` label!

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing! 🎵

