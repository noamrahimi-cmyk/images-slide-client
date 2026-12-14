import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Mock S3 endpoint (dev/preview only).
 *
 * Media URLs use S3 path-style addressing: /mock-s3/<bucket>/<object-key>.
 * - videos/*  -> served as static files from public/mock-s3/<bucket>/videos (offline, range requests)
 * - images/*  -> proxied to picsum.photos so every post gets a unique, real network image:
 *                /mock-s3/<bucket>/images/<seed>.<ext>  ->  https://picsum.photos/seed/<seed>/1080/1350.<ext>
 *
 * Must stay in sync with MOCK_S3 in src/services/posts/mock/constants/mockApi.constants.ts.
 */
const MOCK_S3_IMAGES_PATH = '^/mock-s3/images-slide-media/images/';
const MOCK_S3_IMAGE_PATTERN = /^\/mock-s3\/[^/]+\/images\/([\w-]+)\.(jpg|webp)$/;
const PICSUM_ORIGIN = 'https://picsum.photos';
const PICSUM_SEED_PATH = '/seed/$1/1080/1350.$2';

const mockS3Proxy = {
  [MOCK_S3_IMAGES_PATH]: {
    target: PICSUM_ORIGIN,
    changeOrigin: true,
    followRedirects: true,
    rewrite: (path: string) => path.replace(MOCK_S3_IMAGE_PATTERN, PICSUM_SEED_PATH),
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Reads "paths" ('@/*' -> './src/*') from tsconfig.app.json - no duplicated alias config.
    tsconfigPaths: true,
  },
  server: {
    proxy: mockS3Proxy,
  },
  preview: {
    proxy: mockS3Proxy,
  },
});
