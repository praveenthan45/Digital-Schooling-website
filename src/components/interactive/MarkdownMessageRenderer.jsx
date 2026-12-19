import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Check, Copy } from 'lucide-react';

const KEYWORDS = new Set([
  'def', 'for', 'in', 'if', 'elif', 'else', 'while', 'return', 'import', 'from', 'as',
  'class', 'try', 'except', 'with', 'True', 'False', 'None', 'and', 'or', 'not',
  'const', 'let', 'var', 'function', 'async', 'await', 'export', 'default', 'range', 'print',
]);

function highlightCodeLine(line) {
  const commentMatch = line.match(/^(\s*)(#|\/\/)(.*)$/);
  if (commentMatch) {
    return (
      <>
        {commentMatch[1]}
        <span className="text-slate-400 italic">
          {commentMatch[2]}
          {commentMatch[3]}
        </span>
      </>
    );
  }

  const tokenRegex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('"') || token.startsWith("'")) {
      parts.push(
        <span key={match.index} className="text-emerald-300">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      parts.push(
        <span key={match.index} className="text-amber-300">
          {token}
        </span>
      );
    } else if (KEYWORDS.has(token)) {
      parts.push(
        <span key={match.index} className="font-semibold text-sky-300">
          {token}
        </span>
      );
    } else {
      parts.push(token);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  return (
    <div className="my-2.5 overflow-hidden rounded-xl border border-slate-700/80 bg-[#0F172A] text-slate-100 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3 py-1.5 text-[11px]">
        <span className="font-mono font-semibold uppercase tracking-wider text-sky-300">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
        <code>
          {code.split('\n').map((line, i) => (
            <div key={i}>{highlightCodeLine(line)}</div>
          ))}
        </code>
      </pre>
    </div>
  );
}

function renderKatex(tex, displayMode) {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false, // Disable \href, \url, and raw HTML extensions inside KaTeX
      maxExpand: 500,
    });
  } catch {
    return tex;
  }
}

function isSafeExternalUrl(href) {
  try {
    const parsed = new URL(href);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderInlineSegments(text, keyPrefix = 'in') {
  // Matches inline math $...$ / \(...\), inline code `...`, bold **...**, italic *...*, and markdown links [text](url)
  const pattern =
    /(\$(?!\s)[^$\n]+?(?<!\s)\$|\\\([^)]+?\\\)|`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g;
  const nodes = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('$') && token.endsWith('$')) {
      const html = renderKatex(token.slice(1, -1), false);
      nodes.push(
        <span
          key={key}
          className="inline-block align-middle"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      const html = renderKatex(token.slice(2, -2), false);
      nodes.push(
        <span
          key={key}
          className="inline-block align-middle"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] font-medium text-[#194391]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-bold text-[#0F172A]">
          {renderInlineSegments(token.slice(2, -2), `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-[#475569]">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith('/') && !href.startsWith('//')) {
          nodes.push(
            <Link key={key} to={href} className="font-semibold text-[#2563EB] underline">
              {label}
            </Link>
          );
        } else if (isSafeExternalUrl(href)) {
          nodes.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#2563EB] underline"
            >
              {label}
            </a>
          );
        } else {
          // Block javascript:, data:, vbscript:, or protocol-relative links
          nodes.push(label);
        }
      } else {
        nodes.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function renderTextBlocks(blockText, blockKey) {
  const lines = blockText.split('\n');
  const elements = [];
  let listItems = [];
  let listOrdered = false;

  const flushList = (key) => {
    if (listItems.length === 0) return;
    const Tag = listOrdered ? 'ol' : 'ul';
    elements.push(
      <Tag
        key={key}
        className={
          listOrdered
            ? 'my-2 list-decimal space-y-1 pl-5 text-[13px] leading-relaxed'
            : 'my-2 list-disc space-y-1 pl-5 text-[13px] leading-relaxed'
        }
      >
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInlineSegments(item, `${key}-li-${idx}`)}</li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, lineIdx) => {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();
    const lineKey = `${blockKey}-l-${lineIdx}`;

    if (!trimmed) {
      flushList(`${lineKey}-flush`);
      return;
    }

    if (trimmed === '---' || trimmed === '***') {
      flushList(`${lineKey}-hr-flush`);
      elements.push(<hr key={lineKey} className="my-3 border-slate-200" />);
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushList(`${lineKey}-h-flush`);
      const level = headingMatch[1].length;
      const cls =
        level === 1
          ? 'mt-2 mb-1 font-display text-base font-extrabold text-[#0F172A]'
          : level === 2
            ? 'mt-2 mb-1 font-display text-[15px] font-bold text-[#194391]'
            : 'mt-1.5 mb-1 font-display text-sm font-bold text-[#194391]';
      elements.push(
        <p key={lineKey} className={cls}>
          {renderInlineSegments(headingMatch[2], `${lineKey}-ht`)}
        </p>
      );
      return;
    }

    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listItems.length > 0 && listOrdered) flushList(`${lineKey}-switch`);
      listOrdered = false;
      listItems.push(ulMatch[1]);
      return;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listItems.length > 0 && !listOrdered) flushList(`${lineKey}-switch`);
      listOrdered = true;
      listItems.push(olMatch[1]);
      return;
    }

    flushList(`${lineKey}-p-flush`);
    elements.push(
      <p key={lineKey} className="my-1.5 text-[13px] leading-relaxed text-[#0F172A]">
        {renderInlineSegments(trimmed, `${lineKey}-p`)}
      </p>
    );
  });

  flushList(`${blockKey}-end-flush`);
  return elements;
}

export function MarkdownMessageRenderer({ content = '' }) {
  // Split out fenced code blocks ```lang ... ``` and display math blocks $$ ... $$ / \[ ... \]
  const segments = [];
  const blockPattern = /(```[a-zA-Z0-9_-]*\n[\s\S]*?```|\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\])/g;
  let lastIndex = 0;
  let match;

  while ((match = blockPattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: content.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('```')) {
      const codeMatch = raw.match(/^```([a-zA-Z0-9_-]*)\n([\s\S]*?)```$/);
      segments.push({
        type: 'code',
        language: codeMatch?.[1] || '',
        value: codeMatch?.[2]?.replace(/\n$/, '') || '',
      });
    } else if (raw.startsWith('$$')) {
      segments.push({ type: 'math', value: raw.slice(2, -2) });
    } else if (raw.startsWith('\\[')) {
      segments.push({ type: 'math', value: raw.slice(2, -2) });
    }
    lastIndex = blockPattern.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push({ type: 'text', value: content.slice(lastIndex) });
  }

  return (
    <div className="min-w-0 break-words">
      {segments.map((seg, i) => {
        if (seg.type === 'code') {
          return <CodeBlock key={i} language={seg.language} code={seg.value} />;
        }
        if (seg.type === 'math') {
          const html = renderKatex(seg.value, true);
          return (
            <div
              key={i}
              className="my-2.5 overflow-x-auto rounded-xl border border-sky-100 bg-[#F4F8FF] px-3 py-2 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <Fragment key={i}>{renderTextBlocks(seg.value, `seg-${i}`)}</Fragment>;
      })}
    </div>
  );
}
