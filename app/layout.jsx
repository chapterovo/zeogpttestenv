import './globals.css';
import Nav from './components/Nav';

export const metadata = {
  title: 'ZeoGPT 用户管理',
  description: '仿 zeogpt 的用户管理系统',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
