import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL(".",import.meta.url));
const dev = process.env.NODE_ENV !== "production";
const csp = ["default-src 'self'","script-src 'self' 'unsafe-inline'"+(dev?" 'unsafe-eval'":""),"style-src 'self' 'unsafe-inline'","img-src 'self' data:","font-src 'self'","connect-src 'self'","object-src 'none'","frame-ancestors 'none'","base-uri 'self'","form-action 'self'"].join("; ");
export default {
  poweredByHeader: false,
  output: "standalone", outputFileTracingRoot: root, turbopack: {root},
  async headers(){return [{source:"/:path*",headers:[{key:"Content-Security-Policy",value:csp},{key:"X-Content-Type-Options",value:"nosniff"},{key:"X-Frame-Options",value:"DENY"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},{key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},{key:"X-Robots-Tag",value:process.env.BDSG_PUBLIC_LIVE==="1"?"index, follow":"noindex, nofollow"}]}];}
};