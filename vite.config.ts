// ========== Vite 配置 ==========

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  plugins: [
    react(),

    // 打包分析插件（生产模式下才生效）
    visualizer({
      filename: 'dist/stats.html',  // 报告输出位置
      open: false,                  // 不自动打开
      gzipSize: true,               // 显示 gzip 后的体积
      brotliSize: true,             // 显示 brotli 后的体积
    }),
  ],

  // 打包配置：把代码拆成多个 chunk
  build: {
    rollupOptions: {
      output: {
        // 手动分包：把第三方库单独打一个 chunk
        // 用函数形式（Vite 8 推荐）
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'chart-vendor'
            }
            if (id.includes('react-router')) {
              return 'react-router-vendor'
            }
            if (id.includes('react') || id.includes('scheduler')) {
              return 'react-vendor'
            }
          }
          // 其他代码归到默认 chunk
        },
      },
    },

    // 生成 sourcemap（出问题能定位到原代码）
    sourcemap: false,  // 上线时关掉，能省一些空间
  },
})