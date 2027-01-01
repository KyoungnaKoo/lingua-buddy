import { createHash, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// Claude API 비용이 드는 화면과 API만 잠근다. 비용이 드는 경로를 새로 만들면 여기에 추가한다.
export const config = { matcher: ['/', '/free-talking', '/api/chat'] };

const digest = (s: string) => createHash('sha256').update(s).digest();

/* 비밀번호는 환경 변수 SITE_PASSWORD에 둔다. 아이디는 아무 값이나 된다.
   비밀번호가 없을 때: 내 컴퓨터의 개발 서버와 Vercel 미리보기(Vercel 로그인으로 잠김)는 열고,
   공개 주소는 실수로 열리지 않도록 막는다. */
export function proxy(req: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV === 'development' || process.env.VERCEL_ENV === 'preview') return NextResponse.next();
    return new NextResponse('SITE_PASSWORD is not set.', { status: 503 });
  }

  const [scheme, encoded = ''] = (req.headers.get('authorization') ?? '').split(' ');
  const credentials = Buffer.from(encoded, 'base64').toString('utf8');
  const given = credentials.slice(credentials.indexOf(':') + 1);
  if (scheme.toLowerCase() === 'basic' && timingSafeEqual(digest(given), digest(password))) return NextResponse.next();

  return new NextResponse('Password required.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Lingua Buddy", charset="UTF-8"' },
  });
}
