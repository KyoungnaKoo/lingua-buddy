import type { Metadata } from 'next';
import { Bricolage_Grotesque, IBM_Plex_Sans_KR } from 'next/font/google';
import FreeTalking from './FreeTalking';

const say = Bricolage_Grotesque({ variable: '--font-say', subsets: ['latin'] });
const ui = IBM_Plex_Sans_KR({ variable: '--font-ui', weight: ['400', '600'], subsets: ['latin'] });

export const metadata: Metadata = {
  title: '프리토킹 | Lingua Buddy',
  description: '손을 떼고 영어로 말하는 핸즈프리 대화 연습',
};

export default function Page() {
  return <FreeTalking fonts={`${say.variable} ${ui.variable}`} />;
}
