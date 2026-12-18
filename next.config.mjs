 
const deploymentId =
  process.env.NEXT_PUBLIC_DEPLOYMENT_ID ||
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ||
  'v12';

const deploymentTimestamp =
  process.env.NEXT_PUBLIC_DEPLOYMENT_TIMESTAMP ||
  Date.now().toString();

const nextConfig = {
  devIndicators: false,
  ...(process.env.GITHUB_PAGES === 'true' ? { output: 'export', trailingSlash: true } : {}),
   
   
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  assetPrefix: process.env.NEXT_PUBLIC_BASE_PATH || '',
  env: {
    NEXT_PUBLIC_DEPLOYMENT_ID: deploymentId,
    NEXT_PUBLIC_DEPLOYMENT_TIMESTAMP: deploymentTimestamp,
  },
  images: {
     
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  outputFileTracingIncludes: {
    '/api/**/*': ['./portfolio.db', './public/data/vectors.json'],
  },
  experimental: { optimizePackageImports: ['react-markdown'] },
  ...(process.env.GITHUB_PAGES === 'true'
    ? {}
    : {
        async redirects() {
          return [
            {
              source: '/admin/dashboard',
              destination: '/analytics',
              permanent: true,
            },
            {
              source: '/admin/login',
              destination: '/analytics/login',
              permanent: true,
            },
            {
              source: '/admin',
              destination: '/analytics',
              permanent: true,
            },
          ];
        },
      }),
};
export default nextConfig;
