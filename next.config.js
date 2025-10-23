/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone'
} 
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
module.exports = nextConfig


