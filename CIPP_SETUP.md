# CIPP Document Analysis System

A React + TypeScript application for analyzing documents using the CIPP Evaluation Model (Context, Input, Process, Product) with Google Generative AI.

## Features

- **CIPP Analysis**: Automatically classify document content into Context, Input, Process, Product, or Neutral categories
- **Server-side Processing**: Secure server functions for document analysis
- **Authentication Middleware**: Built-in auth middleware for API protection
- **Annotation System**: Automatic annotation and storage of analysis results

## Project Structure

```
src/
├── server/
│   └── cipp-analysis.ts       # Main CIPP analysis server function
├── middleware/
│   └── auth-middleware.ts      # Authentication middleware
├── lib/
│   └── annotate-gen-fn.ts      # Annotation processing function
├── components/
│   └── CIPPAnalyzer.jsx        # React component for UI
└── ...other files
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

2. Update `.env.local` with your actual values:
   - Get your Google Generative AI API key from [ai.google.dev](https://ai.google.dev/)
   - Set your authentication token

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_actual_api_key
VITE_AUTH_TOKEN=your_actual_token
```

### 3. Install Required Packages

The following packages are required and should be auto-installed:

```bash
npm install @ai-sdk/google ai zod @tanstack/react-start
```

## Usage

### Running the Development Server

```bash
npm start
```

The app will be available at `http://localhost:3000`

### Building for Production

```bash
npm build
```

## CIPP Framework

The CIPP Evaluation Model consists of four main categories:

| Category | Definition | Examples |
|----------|-----------|----------|
| **Context** | Environment, situation, needs, problems, background | Problem identification, needs assessment, organizational background |
| **Input** | Resources, strategies, plans, materials | Budget, staff, technology, proposed strategies |
| **Process** | Implementation, activities, procedures, operations | Activities conducted, procedures, monitoring, adjustments |
| **Product** | Outcomes, results, impacts, effectiveness | Results, impact, effectiveness measures, cost-benefit |
| **Neutral** | Statements not fitting other categories | Introductions, administrative details |

## API Usage

### CIPPAnalyzer Component

```jsx
import { CIPPAnalyzer } from '@/components/CIPPAnalyzer'

export default function App() {
  return <CIPPAnalyzer />
}
```

### Server Function

```typescript
import { generateFn } from '@/server/cipp-analysis'

const result = await generateFn({
  docUrl: 'https://example.com/document.pdf'
})

// Returns:
// {
//   success: true,
//   llmResult: [...CIPP classifications],
//   annotateResult: {...annotation metadata},
//   timestamp: "2025-12-17T..."
// }
```

## Authentication

The `generateFn` server function requires authentication via the `Authorization` header:

```javascript
const headers = {
  'Authorization': `Bearer ${authToken}`
}
```

## Error Handling

The system provides comprehensive error handling:

- Missing authentication tokens
- Invalid API keys
- Document processing errors
- Network errors

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Google Generative AI API key | Yes |
| `VITE_AUTH_TOKEN` | Authentication token for API access | Yes |

## Testing

```bash
npm test
```

## Contributing

1. Follow the existing code structure
2. Update types in TypeScript files
3. Test all changes before committing

## License

See LICENSE file for details

## Support

For issues or questions:
1. Check the [ai-sdk documentation](https://sdk.vercel.ai)
2. Review the [Zod validation library](https://zod.dev)
3. See [TanStack Start documentation](https://tanstack.com/start)
