'use client';

import { useState } from 'react';

export default function CopyButton({ text, label = '复制' }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 剪贴板不可用时的降级：选中提示
      window.prompt('请手动复制：', text);
    }
  }

  return (
    <button className="btn btn-ghost" onClick={onCopy}>
      {copied ? '已复制 ✓' : label}
    </button>
  );
}
