import * as React from "react";

/**
 * Safely renders a constrained subset of Markdown (headings, paragraphs,
 * bullet lists, fenced code blocks, and inline code) as React elements.
 * Never uses dangerouslySetInnerHTML or executes raw HTML.
 */
function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-[5px] bg-[#EAF4FB] px-1.5 py-0.5 font-mono text-[13.5px] text-[#142D40]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#142D40]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-xl border border-[#D6E6F2] bg-[#0F2436] p-4 font-mono text-[13.5px] leading-relaxed text-[#EAF6FC]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      i++;
      continue;
    }

    // Heading 2
    if (line.startsWith("## ")) {
      blocks.push(
        <h3
          key={`h2-${i}`}
          className="pt-3 font-display text-[20px] font-bold tracking-[-0.02em] text-[#142D40]"
        >
          {line.slice(3)}
        </h3>
      );
      i++;
      continue;
    }

    // Heading 3
    if (line.startsWith("### ")) {
      blocks.push(
        <h4
          key={`h3-${i}`}
          className="pt-2 font-display text-[17px] font-bold text-[#142D40]"
        >
          {line.slice(4)}
        </h4>
      );
      i++;
      continue;
    }

    // Bullet list
    if (line.trim().startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc space-y-2 pl-5 text-[16px] leading-[1.64] text-[#455E72]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    blocks.push(
      <p key={`p-${i}`} className="text-[16px] leading-[1.66] text-[#455E72]">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-4 font-sans">{blocks}</div>;
}
