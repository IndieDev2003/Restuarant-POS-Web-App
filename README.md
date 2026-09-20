# Restaurant POS - Next.js + Supabase + shadcn/ui

A modern Point of Sale system for restaurants built with Next.js, Supabase, and shadcn/ui components.

## Features

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Supabase** for backend (database, authentication, real-time)
- **shadcn/ui** for beautiful, accessible UI components
- **Tailwind CSS** for styling
- **Lucide React** for icons

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, or pnpm
- Supabase account (free tier available)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/IndieDev2003/Restuarant-POS-Web-App.git
   cd Restuarant-POS-Web-App/new-pos
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   
   Then edit `.env.local` with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Set up Supabase database:
   - Create a new project at [supabase.com](https://supabase.com)
   - Run the SQL migration:
     ```bash
     # First, install supabase CLI
     npm install -g supabase
     
     # Link to your project
     supabase link --project-ref your-project-ref
     
     # Apply migrations
     supabase db push
     ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
new-pos/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── customers/
│   │   ├── tables/
│   │   ├── orders/
│   │   ├── cashier/
│   │   ├── settings/
│   │   ├── reports/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/             # React components
│   │   ├── ui/                # shadcn/ui components
│   │   ├── pages/             # Page components
│   │   ├── modals/            # Modal components
│   │   ├── Customers/
│   │   ├── Table/
│   │   ├── Cashier/
│   │   ├── Orders/
│   │   ├── Navbar.tsx
│   │   └── Sidebar.tsx
│   ├── lib/                   # Utility functions
│   │   ├── supabase.ts        # Supabase client
│   │   └── utils.ts           # Tailwind class merge utility
│   ├── types/                 # TypeScript types
│   │   └── index.ts
│   └── fonts/                 # Custom fonts
├── supabase/                  # Supabase configuration
│   ├── migrations/            # Database migrations
│   └── config.toml
├── public/                   # Static assets
├── .env.example              # Environment variables template
├── .gitignore
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── postcss.config.js
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run Next.js linter
- `npm run db:push` - Push database migrations to Supabase
- `npm run db:reset` - Reset database
- `npm run db:seed` - Seed database with initial data

## Technologies Used

- **Frontend**: Next.js 14, React 18, TypeScript
- **UI Components**: shadcn/ui, Tailwind CSS, Lucide React
- **Backend**: Supabase (PostgreSQL, Authentication, Storage)
- **State Management**: React Context / Supabase Realtime

## Database Schema

The application uses the following Supabase tables:

1. **customers** - Customer information
2. **tables** - Restaurant tables
3. **menu_items** - Menu items with categories
4. **orders** - Customer orders
5. **order_items** - Individual items in orders
6. **cashier_transactions** - Payment transactions

## Customization

### Adding New shadcn/ui Components

To add new shadcn/ui components:

```bash
npx shadcn-ui@latest add [component-name]
```

For example:
```bash
npx shadcn-ui@latest add card
npx shadcn-ui@latest add table
npx shadcn-ui@latest add form
```

### Theming

Edit the theme in `tailwind.config.ts` to customize colors, fonts, and other design tokens.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The app can be deployed to any platform that supports Next.js. Make sure to:
- Set up the environment variables
- Configure the database connection
- Handle static file serving if needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License
