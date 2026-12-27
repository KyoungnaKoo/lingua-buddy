This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Mystery Riddles (picture-puzzle game)

Open [http://localhost:3000/riddle](http://localhost:3000/riddle) for a hand-drawn picture-riddle game
inspired by mobile "mystery" riddle apps:

- 22 levels: letter riddles (bee → B), picture rebuses (rain + bow → RAINBOW), word rebuses (MAN over BOARD → OVERBOARD), and logic picks (which key opens the lock?).
- Two answer modes: pick a letter from the 3×3 grid, or type the word on the on-screen QWERTY keyboard (physical keyboard works too).
- 3 mistakes per level, feathers 🪶 as hint currency (🔨 removes wrong options, 🪄 reveals a letter), +1 feather for solving without hints.
- Every solved level shows a short Korean note about the English word or idiom, so it doubles as vocabulary practice.
- Progress is saved in `localStorage`. Levels live in `app/riddle/levels.tsx`; add a new one by appending to `LEVELS`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
