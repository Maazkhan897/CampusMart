import type {NextConfig} from 'next';
const config:NextConfig={cacheComponents:true,async redirects(){return [{source:'/shop/:id',destination:'/products/:id',permanent:true},{source:'/old-help/:path*',destination:'/help/:path*',permanent:true}]},async rewrites(){return [{source:'/s/:slug',destination:'/vendors/:slug'}]}};
export default config;
