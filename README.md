# Meme Generator - Full Stack App

A modern, full-stack meme generator built with Next.js, TypeScript, and InstantDB. Create memes, share them with the community, and upvote your favorites!

## Features

- 🎨 **Meme Editor**: Create custom memes with text overlays
- 📤 **Upload & Share**: Post your memes to the community feed
- 👍 **Upvote System**: Vote on your favorite memes
- 🔐 **Authentication**: Secure sign-in with magic code (6-digit verification)
- ⚡ **Real-time Updates**: See new memes and upvotes instantly
- 📱 **Responsive Design**: Works on desktop and mobile

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: InstantDB (real-time database with auth & storage)
- **Styling**: Tailwind CSS
- **State Management**: React Hooks + InstantDB real-time subscriptions

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- InstantDB account (free at [instantdb.com](https://instantdb.com))

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

3. The `.env.local` file is already configured with:

```env
NEXT_PUBLIC_INSTANT_APP_ID=6e147573-99b1-4df3-97c8-81935beb2ace
```

If you need to use a different InstantDB app, replace the value above.

4. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with Navbar
│   ├── page.tsx            # Home page (redirects to feed)
│   ├── editor/
│   │   └── page.tsx        # Meme editor page
│   ├── feed/
│   │   └── page.tsx        # Meme feed page
│   └── globals.css         # Global styles
├── components/
│   ├── Navbar.tsx          # Navigation header
│   ├── AuthButton.tsx      # Authentication UI
│   ├── MemeCard.tsx        # Meme display card
│   ├── UpvoteButton.tsx    # Upvote button
│   ├── LoadingSpinner.tsx  # Loading state
│   └── ErrorMessage.tsx    # Error display
├── lib/
│   └── db.ts               # InstantDB client
├── public/
│   └── Assets/             # Template images
├── instant.schema.ts       # Database schema
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## How to Use

### Creating a Meme

1. Navigate to the "Create Meme" page
2. Select a template or upload your own image
3. Add text with customizable colors
4. Click "Add Text" to place text on the image
5. Text boxes can be selected and manipulated on the canvas
6. Click "Download" to save locally or "Post Meme" to share with the community

### Browsing & Upvoting

1. Go to the "Browse Feed" page
2. View all memes posted by the community
3. Sort by "Popular" (most upvotes) or "Newest"
4. Click the upvote button to vote on memes you like
5. Click again to remove your upvote

### Authentication

1. Click "Sign In" in the navigation bar
2. Enter your email address
3. Check your email for a 6-digit verification code
4. Enter the code to complete sign-in
5. You can now post memes and upvote!

## Database Schema

### Entities

- **$users**: Built-in InstantDB users (email)
- **memes**: Meme posts with image, author, timestamps, and upvote count
- **upvotes**: User upvotes on memes

### Relationships

- `memes.author` → `$users` (one-to-one)
- `upvotes.meme` → `memes` (one-to-one)
- `upvotes.user` → `$users` (one-to-one)

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add the `NEXT_PUBLIC_INSTANT_APP_ID` environment variable
4. Deploy!

### Other Platforms

- Netlify
- Railway
- Any platform that supports Next.js

## Features to Add

- [ ] Image editing (crop, resize, filters)
- [ ] More text customization (fonts, sizes, rotation)
- [ ] Comments on memes
- [ ] User profiles
- [ ] Meme categories/tags
- [ ] Search functionality
- [ ] Meme templates library

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
