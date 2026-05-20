import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '聊天分析助手',
  description: '粘贴微信聊天记录，一键洞察真实意图'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
