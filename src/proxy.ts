import {NextRequest,NextResponse} from 'next/server';
import {jwtVerify} from 'jose';
export async function proxy(request:NextRequest){
 const token=request.cookies.get('campus_session')?.value;
 if(token){try{await jwtVerify(token,new TextEncoder().encode(process.env.SESSION_SECRET!));return NextResponse.next()}catch{}}
 const url=new URL('/login',request.url);url.searchParams.set('next',request.nextUrl.pathname+request.nextUrl.search);return NextResponse.redirect(url);
}
export const config={matcher:['/account/:path*','/vendor/:path*','/admin/:path*']};
