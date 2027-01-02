import Link from 'next/link';
import Game from './Game';

export default function RiddlePage() {
  return (
    <Game
      home={
        <Link href="/" className="hover:underline">
          ← LINGUA BUDDY
        </Link>
      }
    />
  );
}
