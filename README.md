# Cloud Mining Platform

A full-stack cloud mining web application built with React, Supabase, and Vercel.

## Tech Stack

- **Frontend**: React 19 + Vite + JavaScript
- **Backend/Database/Auth**: Supabase (PostgreSQL + RLS + Auth + Edge Functions)
- **Deployment**: Vercel
- **Styling**: Custom CSS with CSS Variables
- **Icons**: Lucide React
- **QR Codes**: qrcode.react

## Features

- User authentication (email/password with email verification)
- Multiple mining plans with different returns and durations
- Daily earnings calculation via Supabase Cron/Edge Functions
- Deposit system with multiple crypto networks (USDT-TRC20, USDT-BEP20, USDT-ERC20, BTC, BNB)
- Withdrawal system with 5% fee
- Admin dashboard for managing users, plans, deposits, withdrawals, and promotional cards
- Policy pages (Privacy, Terms, Withdrawal, Risk Disclaimer)
- Responsive design optimized for mobile and desktop

## Project Structure

```
├── src/
│   ├── components/       # Reusable UI components
│   ├── contexts/         # React contexts (Auth, Admin)
│   ├── lib/              # Supabase client
│   ├── pages/            # Page components
│   ├── App.jsx           # Main app with routing
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── supabase/
│   ├── functions/        # Edge Functions
│   └── schema.sql        # Database schema
├── public/               # Static assets
└── vercel.json           # Vercel configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- Vercel account (for deployment)

### Local Development

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

### Supabase Setup

1. Create a new Supabase project
2. Run the SQL schema from `supabase/schema.sql` in the Supabase SQL Editor
3. Enable Email authentication in Supabase Auth settings
4. Configure Edge Functions for daily earnings calculation:
   - Deploy the `calculate-daily-earnings` function
   - Set up a cron job to run daily (see `supabase/functions/setup_cron.sql`)
5. Add your Supabase URL and Anon Key to environment variables

### Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key |

For Edge Functions (server-side only):
| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (keep secret!) |

### Deployment to Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

## Database Schema

- **profiles** - User profiles extending auth.users
- **plans** - Mining investment plans
- **investments** - User investments
- **earnings** - Daily earnings records
- **deposits** - Deposit requests
- **withdrawals** - Withdrawal requests
- **ads** - Promotional cards (Neero card)
- **policies** - Legal policy pages
- **deposit_addresses** - Configurable deposit wallet addresses

All tables have Row Level Security (RLS) enabled with appropriate policies.

## Security

- All sensitive data stored in environment variables
- RLS policies on all database tables
- Service role key only used in Edge Functions
- No personal information in codebase
- Fake git config for privacy

## Admin Access

Set a user's `role` to `'admin'` in the `profiles` table to grant admin dashboard access at `/admin`.

## License

Private project - not for distribution.