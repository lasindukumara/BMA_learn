"use client";

import React, { useState, useRef, useLayoutEffect } from "react";

import {
  Bold, Italic, Underline,
  Heading1, Heading2, Heading3, Heading4, Heading5, Heading6, Type,
  AlignLeft, AlignCenter, AlignRight,
  Link, Image as ImageIcon, Table,
  WholeWord
} from "lucide-react";

// ... (your existing component setup and state) ...
// --- 1. JSON to HTML Generator ---
const generateHtmlFromJson = (editorData) => {
  if (!editorData || !editorData.text) return '<br data-bogus="true" />';

  const { text, formatting, links = [], blocks = [] } = editorData;
  const charStyles = Array.from({ length: text.length }, () => ({}));
  const charLinks = Array.from({ length: text.length }, () => null);

  if (formatting && Array.isArray(formatting)) {
    formatting.forEach(({ start, end, style }) => {
      for (let i = start; i < end; i++) {
        if (i < text.length) charStyles[i] = { ...charStyles[i], ...style };
      }
    });
  }

  if (links && Array.isArray(links)) {
    links.forEach(({ start, end, href }) => {
      for (let i = start; i < end; i++) {
        if (i < text.length) charLinks[i] = href;
      }
    });
  }

  const getCssStr = (styleObj) => {
    if (!styleObj || Object.keys(styleObj).length === 0) return "";
    return Object.entries(styleObj)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, v]) => {
        const kebabKey = k.replace(/([A-Z])/g, "-$1").toLowerCase();
        return `${kebabKey}: ${v};`;
      })
      .join(" ");
  };

  let html = "";
  let currentChunk = "";
  let currentStyleStr = null;
  let currentHref = null;

  const escapeHtml = (value) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const renderBlock = (block) => {
    const align = block.align || "left";
    if (block.type === "image") {
      return `<div data-block="image" data-align="${align}" style="text-align: ${align}; margin: 8px 0;"><img src="${escapeHtml(block.src || "")}" alt="" style="max-width: 100%; height: auto;" /></div>`;
    }

    if (block.type === "table") {
      const rows = Math.max(1, Number(block.rows) || 2);
      const cols = Math.max(1, Number(block.cols) || 2);
      let tableHtml = `<div data-block="table" data-align="${align}" style="text-align: ${align}; margin: 8px 0;"><table style="border-collapse: collapse; margin: 0 auto;">`;
      for (let r = 0; r < rows; r++) {
        tableHtml += "<tr>";
        for (let c = 0; c < cols; c++) {
          tableHtml +=
            '<td style="border: 1px solid #999; min-width: 70px; height: 32px; padding: 4px;">&nbsp;</td>';
        }
        tableHtml += "</tr>";
      }
      tableHtml += "</table></div>";
      return tableHtml;
    }

    return "";
  };

  const flushChunk = () => {
    if (!currentChunk) return;
    const escapedChunk = escapeHtml(currentChunk);
    const content = currentStyleStr
      ? `<span style="${currentStyleStr}">${escapedChunk}</span>`
      : escapedChunk;
    html += currentHref
      ? `<a href="${escapeHtml(currentHref)}" target="_blank" rel="noopener noreferrer">${content}</a>`
      : content;
    currentChunk = "";
  };

  const blocksByIndex = new Map();
  blocks.forEach((block) => {
    const index = Math.max(0, Math.min(text.length, Number(block.index) || 0));
    if (!blocksByIndex.has(index)) blocksByIndex.set(index, []);
    blocksByIndex.get(index).push(block);
  });

  for (let i = 0; i <= text.length; i++) {
    const styleStr = i < text.length ? getCssStr(charStyles[i]) : null;
    const href = i < text.length ? charLinks[i] : null;

    if (blocksByIndex.has(i)) {
      flushChunk();
      blocksByIndex.get(i).forEach((block) => {
        html += renderBlock(block);
      });
    }

    if (i === 0) {
      currentStyleStr = styleStr;
      currentHref = href;
      currentChunk += text[i];
    } else if (
      i === text.length ||
      styleStr !== currentStyleStr ||
      href !== currentHref
    ) {
      flushChunk();
      currentStyleStr = styleStr;
      currentHref = href;
      currentChunk = text[i] || "";
    } else {
      currentChunk += text[i];
    }
  }

  // Ensure trailing newlines force the editor to expand downward
  if (text.endsWith("\n")) {
    html += '<br data-bogus="true" />';
  }

  return html;
};

// --- 2. HTML to JSON Parser ---
const parseHtmlToJson = (htmlString) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  let text = "";
  let formatting = [];
  let links = [];
  let blocks = [];
  let currentIndex = 0;

  const traverse = (node, inheritedStyles, inheritedLink) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const nodeText = node.textContent;
      if (nodeText) {
        if (Object.keys(inheritedStyles).length > 0) {
          formatting.push({
            start: currentIndex,
            end: currentIndex + nodeText.length,
            style: { ...inheritedStyles },
          });
        }
        if (inheritedLink) {
          links.push({
            start: currentIndex,
            end: currentIndex + nodeText.length,
            href: inheritedLink,
          });
        }
        text += nodeText;
        currentIndex += nodeText.length;
      }
    } else if (node.nodeName === "BR") {
      if (!node.dataset?.bogus) {
        text += "\n";
        currentIndex += 1;
      }
    } else if (node.nodeName === "IMG") {
      blocks.push({
        type: "image",
        index: currentIndex,
        src: node.getAttribute("src") || "",
        align:
          node.closest("[data-block]")?.getAttribute("data-align") || "left",
      });
    } else if (node.nodeName === "TABLE") {
      blocks.push({
        type: "table",
        index: currentIndex,
        rows: node.rows?.length || 2,
        cols: node.rows?.[0]?.cells?.length || 2,
        align:
          node.closest("[data-block]")?.getAttribute("data-align") || "left",
      });
    } else if (node.nodeName === "DIV" || node.nodeName === "P") {
      if (currentIndex > 0) {
        text += "\n";
        currentIndex += 1;
      }
      let currentStyles = { ...inheritedStyles };
      node.childNodes.forEach((child) =>
        traverse(child, currentStyles, inheritedLink),
      );
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      let currentStyles = { ...inheritedStyles };
      if (node.style && node.style.length > 0) {
        for (let i = 0; i < node.style.length; i++) {
          const cssProp = node.style[i];
          const camelProp = cssProp.replace(/-([a-z])/g, (g) =>
            g[1].toUpperCase(),
          );
          currentStyles[camelProp] = node.style[cssProp];
        }
      }
      const currentLink =
        node.nodeName === "A"
          ? node.getAttribute("href") || inheritedLink
          : inheritedLink;
      node.childNodes.forEach((child) =>
        traverse(child, currentStyles, currentLink),
      );
    }
  };

  traverse(doc.body, {}, null);
  return { text, formatting, links, blocks };
};

// --- 3. DOM Selection Mapper (UPGRADED) ---
const getAbsoluteOffset = (container, node, offset) => {
  const range = document.createRange();
  range.setStart(container, 0);
  range.setEnd(node, offset);

  const fragment = range.cloneContents();

  const getLength = (currentNode) => {
    if (currentNode.nodeType === Node.TEXT_NODE) {
      return currentNode.textContent?.length || 0;
    }

    if (currentNode.nodeName === "BR") {
      return currentNode.dataset?.bogus ? 0 : 1;
    }

    let total = 0;
    currentNode.childNodes.forEach((child) => {
      total += getLength(child);
    });
    return total;
  };

  return getLength(fragment);
};

// --- 4. Cursor Restorer ---
const restoreSelection = (container, start, end) => {
  const resolveDomPoint = (root, targetOffset) => {
    let currentOffset = 0;
    let point = { node: root, offset: root.childNodes.length };

    const setPointAroundBr = (brNode, placeAfter) => {
      const parent = brNode.parentNode;
      if (!parent) return;
      const index = Array.prototype.indexOf.call(parent.childNodes, brNode);
      point = { node: parent, offset: placeAfter ? index + 1 : index };
    };

    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const len = node.textContent.length;
        if (targetOffset <= currentOffset + len) {
          point = {
            node,
            offset: Math.max(0, Math.min(len, targetOffset - currentOffset)),
          };
          return true;
        }
        currentOffset += len;
        return false;
      }

      if (node.nodeName === "BR" && !node.dataset?.bogus) {
        if (targetOffset === currentOffset) {
          setPointAroundBr(node, false);
          return true;
        }
        currentOffset += 1;
        if (targetOffset === currentOffset) {
          setPointAroundBr(node, true);
          return true;
        }
        return false;
      }

      for (let i = 0; i < node.childNodes.length; i++) {
        if (walk(node.childNodes[i])) return true;
      }

      return false;
    };

    walk(root);
    return point;
  };

  const textLength = parseHtmlToJson(container.innerHTML).text.length;
  const safeStart = Math.max(0, Math.min(start, textLength));
  const safeEnd = Math.max(0, Math.min(end, textLength));

  const startPoint = resolveDomPoint(container, safeStart);
  const endPoint = resolveDomPoint(container, safeEnd);

  const sel = globalThis.getSelection?.();
  if (!sel) return;
  const range = document.createRange();

  try {
    range.setStart(startPoint.node, startPoint.offset);
    range.setEnd(endPoint.node, endPoint.offset);
    sel.removeAllRanges();
    sel.addRange(range);
  } catch (error) {
    // Keep cursor at the end as a safe fallback instead of jumping to start.
    range.selectNodeContents(container);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
    console.warn(
      "Failed to restore exact selection, used end-of-content fallback.",
      error,
    );
  }
};

// --- MAIN COMPONENT ---
export default function CustomEditor() {
  const editorRef = useRef(null);
  const skipNextDomSyncRef = useRef(false);
  const [savedSelection, setSavedSelection] = useState(null);

  const headingStyles = {
    h1: { fontSize: "2em", fontWeight: "700", lineHeight: "1.2" },
    h2: { fontSize: "1.5em", fontWeight: "700", lineHeight: "1.25" },
    h3: { fontSize: "1.17em", fontWeight: "700", lineHeight: "1.3" },
    h4: { fontSize: "1em", fontWeight: "700", lineHeight: "1.35" },
    h5: { fontSize: "0.83em", fontWeight: "700", lineHeight: "1.4" },
    h6: { fontSize: "0.67em", fontWeight: "700", lineHeight: "1.45" },
    normal: { fontSize: "1em", fontWeight: "400", lineHeight: "1.5" },
  };

  const [editorState, setEditorState] = useState({
    text: "Highlight some text and make it bold!\nPress enter to test the fixed line drop.",
    formatting: [],
    links: [],
    blocks: [],
  });

  useLayoutEffect(() => {
    if (editorRef.current) {
      const newHtml = generateHtmlFromJson(editorState);
      const shouldSyncDom = !skipNextDomSyncRef.current || !!savedSelection;
      if (shouldSyncDom && editorRef.current.innerHTML !== newHtml) {
        editorRef.current.innerHTML = newHtml;
      }
      if (savedSelection) {
        const { start, end } = savedSelection;
        editorRef.current.focus();
        restoreSelection(editorRef.current, start, end);
        requestAnimationFrame(() => {
          if (editorRef.current) {
            editorRef.current.focus();
            restoreSelection(editorRef.current, start, end);
          }
        });
        setSavedSelection(null);
      }
      skipNextDomSyncRef.current = false;
    }
  }, [editorState, savedSelection]);

  const handleInput = () => {
    if (!editorRef.current) return;
    const newState = parseHtmlToJson(editorRef.current.innerHTML);
    skipNextDomSyncRef.current = true;
    setEditorState(newState);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();

      // Let the browser insert a real line break to keep caret behavior stable.
      if (typeof document.execCommand === "function") {
        document.execCommand("insertLineBreak");
      }

      if (!editorRef.current) return;
      const newState = parseHtmlToJson(editorRef.current.innerHTML);
      skipNextDomSyncRef.current = true;
      setEditorState(newState);
    }
  };

  const applyStyleObject = (styleObject) => {
    if (!editorRef.current) return;
    const sel = globalThis.getSelection?.();
    if (!sel) return;
    if (!sel.rangeCount || sel.isCollapsed) return;

    const range = sel.getRangeAt(0);
    const start = getAbsoluteOffset(
      editorRef.current,
      range.startContainer,
      range.startOffset,
    );
    const end = getAbsoluteOffset(
      editorRef.current,
      range.endContainer,
      range.endOffset,
    );

    const actualStart = Math.min(start, end);
    const actualEnd = Math.max(start, end);

    if (actualStart === actualEnd) return;

    setSavedSelection({ start: actualStart, end: actualEnd });

    setEditorState((prevState) => {
      const newFormatting = [
        ...prevState.formatting,
        {
          start: actualStart,
          end: actualEnd,
          style: styleObject,
        },
      ];
      return { ...prevState, formatting: newFormatting };
    });
  };

  const getSelectionOffsets = (allowCollapsed = false) => {
    if (!editorRef.current) return null;
    const sel = globalThis.getSelection?.();
    if (!sel || !sel.rangeCount) return null;
    if (!allowCollapsed && sel.isCollapsed) return null;

    const range = sel.getRangeAt(0);
    const start = getAbsoluteOffset(
      editorRef.current,
      range.startContainer,
      range.startOffset,
    );
    const end = getAbsoluteOffset(
      editorRef.current,
      range.endContainer,
      range.endOffset,
    );

    return { start: Math.min(start, end), end: Math.max(start, end) };
  };

  const applyLink = () => {
    const offsets = getSelectionOffsets(false);
    if (!offsets) return;

    const url = globalThis.prompt?.("Enter URL (https://...)", "https://");
    if (!url) return;

    setSavedSelection({ start: offsets.start, end: offsets.end });
    setEditorState((prevState) => ({
      ...prevState,
      links: [
        ...(prevState.links || []),
        { start: offsets.start, end: offsets.end, href: url.trim() },
      ],
    }));
  };

  const insertBlock = (blockFactory) => {
    const offsets = getSelectionOffsets(true);
    if (!offsets) return;

    const block = blockFactory(offsets.start);
    if (!block) return;

    setSavedSelection({ start: offsets.start, end: offsets.start });
    setEditorState((prevState) => {
      const nextBlocks = [...(prevState.blocks || []), block].sort(
        (a, b) => a.index - b.index,
      );
      return { ...prevState, blocks: nextBlocks };
    });
  };

  const insertImageFromUrl = () => {
    const src = globalThis.prompt?.("Image URL", "https://");
    if (!src) return;
    const align = (
      globalThis.prompt?.("Image alignment: left, center, right", "center") ||
      "center"
    ).toLowerCase();
    const safeAlign = ["left", "center", "right"].includes(align)
      ? align
      : "center";

    insertBlock((index) => ({
      type: "image",
      index,
      src: src.trim(),
      align: safeAlign,
    }));
  };

  const insertTableBlock = () => {
    const rowsInput = globalThis.prompt?.("Table rows", "2");
    const colsInput = globalThis.prompt?.("Table columns", "2");
    if (!rowsInput || !colsInput) return;
    const align = (
      globalThis.prompt?.("Table alignment: left, center, right", "center") ||
      "center"
    ).toLowerCase();
    const safeAlign = ["left", "center", "right"].includes(align)
      ? align
      : "center";

    insertBlock((index) => ({
      type: "table",
      index,
      rows: Math.max(1, Number(rowsInput) || 2),
      cols: Math.max(1, Number(colsInput) || 2),
      align: safeAlign,
    }));
  };

  const applyAlignment = (align) => {
    applyStyleObject({ display: "block", textAlign: align });
  };

  const applyFormatting = (styleProp, styleValue) => {
    applyStyleObject({ [styleProp]: styleValue });
  };

  return (
    <div
      style={{
        maxWidth: "850px",
        margin: "40px auto",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* --- Rich Text Toolbar --- */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "16px",
          padding: "8px",
          background: "#f9fafb",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        }}
      >
        {/* Text Formatting Group */}
        <div
          style={{
            display: "flex",
            gap: "2px",
            paddingRight: "12px",
            borderRight: "1px solid #d1d5db",
          }}
        >
          <button
            title="Bold"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormatting("fontWeight", "bold");
            }}
            style={iconBtnStyle}
          >
            <Bold size={18} />
          </button>
          <button
            title="Italic"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormatting("fontStyle", "italic");
            }}
            style={iconBtnStyle}
          >
            <Italic size={18} />
          </button>
          <button
            title="Underline"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormatting("textDecoration", "underline");
            }}
            style={iconBtnStyle}
          >
            <Underline size={18} />
          </button>
        </div>

        {/* Alignment Group */}
        <div
          style={{
            display: "flex",
            gap: "2px",
            paddingRight: "12px",
            borderRight: "1px solid #d1d5db",
          }}
        >
          <button
            title="Align Left"
            onMouseDown={(e) => {
              e.preventDefault();
              applyAlignment("left");
            }}
            style={iconBtnStyle}
          >
            <AlignLeft size={18} />
          </button>
          <button
            title="Align Center"
            onMouseDown={(e) => {
              e.preventDefault();
              applyAlignment("center");
            }}
            style={iconBtnStyle}
          >
            <AlignCenter size={18} />
          </button>
          <button
            title="Align Right"
            onMouseDown={(e) => {
              e.preventDefault();
              applyAlignment("right");
            }}
            style={iconBtnStyle}
          >
            <AlignRight size={18} />
          </button>
        </div>

        {/* Headings Group */}
        <div
          style={{
            display: "flex",
            gap: "2px",
            paddingRight: "12px",
            borderRight: "1px solid #d1d5db",
          }}
        >
          <button
            title="Normal Text"
            onMouseDown={(e) => {
              e.preventDefault();
              applyStyleObject(headingStyles.normal);
            }}
            style={iconBtnStyle}
          >
            <Type size={18} />
          </button>
          <button
            title="Heading 1"
            onMouseDown={(e) => {
              e.preventDefault();
              applyStyleObject(headingStyles.h1);
            }}
            style={iconBtnStyle}
          >
            <Heading1 size={18} />
          </button>
          <button
            title="Heading 2"
            onMouseDown={(e) => {
              e.preventDefault();
              applyStyleObject(headingStyles.h2);
            }}
            style={iconBtnStyle}
          >
            <Heading2 size={18} />
          </button>
          <button
            title="Heading 3"
            onMouseDown={(e) => {
              e.preventDefault();
              applyStyleObject(headingStyles.h3);
            }}
            style={iconBtnStyle}
          >
            <Heading3 size={18} />
          </button>
        </div>

        {/* Typography Group (Fonts & Sizes) */}
        <div
          style={{
            display: "flex",
            gap: "4px",
            paddingRight: "12px",
            borderRight: "1px solid #d1d5db",
            alignItems: "center",
          }}
        >
          {/* Font Family */}
          <div
            style={{
              display: "flex",
              gap: "2px",
              background: "#e5e7eb",
              padding: "2px",
              borderRadius: "4px",
            }}
          >
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                applyFormatting("fontFamily", "Arial, sans-serif");
              }}
              style={{ ...textBtnStyle, fontFamily: "Arial, sans-serif" }}
            >
              Sans
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                applyFormatting("fontFamily", "Georgia, serif");
              }}
              style={{ ...textBtnStyle, fontFamily: "Georgia, serif" }}
            >
              Serif
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                applyFormatting("fontFamily", "'Courier New', monospace");
              }}
              style={{
                ...textBtnStyle,
                fontFamily: "'Courier New', monospace",
              }}
            >
              Mono
            </button>
          </div>
          {/* Font Size */}
          <div
            style={{
              display: "flex",
              gap: "2px",
              background: "#e5e7eb",
              padding: "2px",
              borderRadius: "4px",
              marginLeft: "4px",
            }}
          >
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                applyFormatting("fontSize", "12px");
              }}
              style={textBtnStyle}
            >
              12px
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                applyFormatting("fontSize", "16px");
              }}
              style={textBtnStyle}
            >
              16px
            </button>
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                applyFormatting("fontSize", "22px");
              }}
              style={textBtnStyle}
            >
              22px
            </button>
          </div>
        </div>

        {/* Insert Group */}
        <div style={{ display: "flex", gap: "2px" }}>
          <button
            title="Insert Link"
            onMouseDown={(e) => {
              e.preventDefault();
              applyLink();
            }}
            style={iconBtnStyle}
          >
            <Link size={18} />
          </button>
          <button
            title="Insert Image"
            onMouseDown={(e) => {
              e.preventDefault();
              insertImageFromUrl();
            }}
            style={iconBtnStyle}
          >
            <ImageIcon size={18} />
          </button>
          <button
            title="Insert Table"
            onMouseDown={(e) => {
              e.preventDefault();
              insertTableBlock();
            }}
            style={iconBtnStyle}
          >
            <Table size={18} />
          </button>
        </div>
      </div>

      {/* --- Editor Area --- */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        suppressContentEditableWarning={true}
        style={{
          border: "1px solid #d1d5db",
          padding: "20px",
          minHeight: "300px",
          borderRadius: "8px",
          outline: "none",
          fontSize: "16px",
          lineHeight: "1.6",
          whiteSpace: "pre-wrap",
          background: "#ffffff",
          boxShadow: "inset 0 1px 2px 0 rgba(0, 0, 0, 0.05)",
          color: "#1f2937",
        }}
      />

      {/* --- Debug View --- */}
      <div
        style={{
          marginTop: "32px",
          background: "#1f2937",
          padding: "16px",
          borderRadius: "8px",
          color: "#f9fafb",
        }}
      >
        <h3
          style={{
            margin: "0 0 12px 0",
            fontSize: "14px",
            color: "#9ca3af",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Live Database JSON
        </h3>
        <pre
          style={{
            margin: 0,
            whiteSpace: "pre-wrap",
            wordWrap: "break-word",
            fontSize: "13px",
            fontFamily: "'Courier New', monospace",
          }}
        >
          {JSON.stringify(editorState, null, 2)}
        </pre>
      </div>
    </div>
  );
}

// Helper styles to keep JSX clean
const iconBtnStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "6px",
  cursor: "pointer",
  background: "transparent",
  color: "#4b5563",
  border: "1px solid transparent",
  borderRadius: "4px",
  transition: "all 0.2s ease",
};

const textBtnStyle = {
  padding: "4px 8px",
  cursor: "pointer",
  background: "transparent",
  border: "none",
  borderRadius: "4px",
  fontSize: "13px",
  color: "#374151",
};
