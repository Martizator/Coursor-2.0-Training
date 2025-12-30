# DocFlow - AI-Powered Document Editor

A modern document editing application with AI assistance and knowledge management. Write smarter with GPT-4o and your reference materials.

## Features

- **Rich Text Editor**: Beautiful Slate-based editor with formatting (bold, italic, underline, headings)
- **Knowledge Library**: Add reference materials that AI uses when helping you write
- **AI Writing Assistant**: Chat with GPT-4o to generate, edit, and improve your documents
- **Auto-save**: Documents save automatically as you type
- **Authentication**: Secure login with email/password or Google OAuth

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS
- **Rich Text**: Slate.js
- **Backend**: Convex (database, serverless functions)
- **Auth**: Convex Auth
- **AI**: OpenAI GPT-4o

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Convex account (free at [convex.dev](https://convex.dev))
- An OpenAI API key
- (Optional) Google OAuth credentials for social login

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Convex**:
   ```bash
   npx convex dev
   ```
   This will prompt you to log in and create a new project.

3. **Configure environment variables**:
   
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_CONVEX_URL=your_convex_deployment_url
   ```

4. **Set Convex environment variables** (in Convex Dashboard > Settings > Environment Variables):
   - `AUTH_SECRET`: Generate with `npx convex auth generate-secret`
   - `OPENAI_API_KEY`: Your OpenAI API key
   - `GOOGLE_CLIENT_ID`: (Optional) For Google OAuth
   - `GOOGLE_CLIENT_SECRET`: (Optional) For Google OAuth

5. **Run the development server**:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing page
│   ├── auth/page.tsx      # Login/Signup
│   ├── dashboard/page.tsx # Document list
│   └── document/[id]/     # Document editor
├── components/
│   ├── editor/            # Editor components
│   │   ├── SlateEditor.tsx
│   │   ├── EditorToolbar.tsx
│   │   ├── KnowledgeSidebar.tsx
│   │   └── AIChatSidebar.tsx
│   └── providers/         # Context providers
├── convex/                # Convex backend
│   ├── schema.ts          # Database schema
│   ├── auth.ts            # Auth configuration
│   ├── documents.ts       # Document CRUD
│   ├── knowledge.ts       # Knowledge CRUD
│   └── ai.ts              # OpenAI integration
└── lib/                   # Utilities
```

## Usage

1. **Sign up or log in** on the auth page
2. **Create a new document** from the dashboard
3. **Add knowledge** in the left sidebar - paste notes, references, or research
4. **Write with AI** using the right sidebar chat - ask it to help write, edit, or improve
5. **Format text** using the toolbar or keyboard shortcuts (Ctrl+B, Ctrl+I, Ctrl+U)

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+B   | Bold   |
| Ctrl+I   | Italic |
| Ctrl+U   | Underline |

## License

MIT

