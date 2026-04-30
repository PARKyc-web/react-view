import { useEffect, useRef } from "react";
import {
  Bold,
  CheckSquare,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export function RichHtmlEditor({ html, onChange, placeholder }) {
  const editorRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || editor.innerHTML === html) return;

    editor.innerHTML = html;
    moveCaretToEnd(editor);
  }, [html]);

  const emitChange = () => {
    onChange(editorRef.current?.innerHTML || "");
  };

  const handleInput = () => {
    const editor = editorRef.current;

    if (editor && applyNotionShortcut(editor)) {
      emitChange();
      return;
    }

    emitChange();
  };

  const runCommand = (command) => {
    editorRef.current?.focus();
    document.execCommand(command, false, null);
    emitChange();
  };

  const formatBlock = (tagName) => {
    editorRef.current?.focus();
    document.execCommand("formatBlock", false, tagName);
    emitChange();
  };

  const insertHtml = (value) => {
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, value);
    emitChange();
  };

  const insertImages = (files) => {
    [...files]
      .filter((file) => file.type.startsWith("image/"))
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          insertHtml(
            `<figure style="margin: 12px 0;"><img src="${reader.result}" alt="${escapeHtml(file.name)}" style="max-width: 100%; border-radius: 12px;" /></figure><p><br></p>`
          );
        };
        reader.readAsDataURL(file);
      });
  };

  const handleImageSelect = (event) => {
    insertImages(event.target.files || []);
    event.target.value = "";
  };

  const handlePaste = (event) => {
    const imageFiles = [...event.clipboardData.files].filter((file) =>
      file.type.startsWith("image/")
    );

    event.preventDefault();

    if (imageFiles.length) {
      insertImages(imageFiles);
      return;
    }

    const text = event.clipboardData.getData("text/plain");
    if (!text) return;

    insertHtml(createParagraphsFromText(text));
  };

  const handleDrop = (event) => {
    const imageFiles = [...event.dataTransfer.files].filter((file) =>
      file.type.startsWith("image/")
    );

    if (!imageFiles.length) return;

    event.preventDefault();
    insertImages(imageFiles);
  };

  const insertTodo = () => {
    insertHtml(
      '<p data-notion-block="todo"><label><input type="checkbox" /> <span>Todo</span></label></p>'
    );
  };

  const insertDivider = () => {
    insertHtml('<hr data-notion-block="divider" /><p><br></p>');
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Backspace" && event.key !== "Delete") return;

    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    if (!range.collapsed || !editor.contains(range.commonAncestorContainer)) {
      return;
    }

    const card = findAdjacentFileCard(editor, range, event.key);
    if (!card) return;

    event.preventDefault();
    const caretTarget = getCaretFallback(editor, card, event.key);
    card.remove();
    emitChange();
    placeCaret(caretTarget || editor, event.key === "Backspace" ? "start" : "end");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Heading 1"
          onClick={() => formatBlock("h1")}
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Heading 2"
          onClick={() => formatBlock("h2")}
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Heading 3"
          onClick={() => formatBlock("h3")}
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Bold"
          onClick={() => runCommand("bold")}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Italic"
          onClick={() => runCommand("italic")}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Bulleted list"
          onClick={() => runCommand("insertUnorderedList")}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Numbered list"
          onClick={() => runCommand("insertOrderedList")}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Todo"
          onClick={insertTodo}
        >
          <CheckSquare className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Quote"
          onClick={() => formatBlock("blockquote")}
        >
          <Quote className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Divider"
          onClick={insertDivider}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Insert image"
          onClick={() => imageInputRef.current?.click()}
        >
          <ImagePlus className="h-4 w-4" />
        </Button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleImageSelect}
        />
      </div>

      <div className="relative">
        {!html && (
          <div className="pointer-events-none absolute left-4 top-4 text-sm text-slate-400">
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="notion-editor min-h-[260px] w-full overflow-auto px-4 py-4 text-left text-sm leading-6 text-slate-800 outline-none [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_blockquote]:text-slate-600 [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_hr]:my-4 [&_hr]:border-slate-200 [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
          onInput={handleInput}
          onBlur={emitChange}
          onPaste={handlePaste}
          onDrop={handleDrop}
          onKeyDown={handleKeyDown}
        />
      </div>
    </div>
  );
}

function applyNotionShortcut(editor) {
  const selection = window.getSelection();
  if (!selection.rangeCount) return false;

  const range = selection.getRangeAt(0);
  if (!range.collapsed || !editor.contains(range.commonAncestorContainer)) {
    return false;
  }

  const block = getShortcutTarget(editor, range);
  if (!block || block.node.matches?.("[data-file-id]")) return false;

  const text = block.text;

  if (text === "---") {
    const paragraph = document.createElement("p");
    paragraph.innerHTML = "<br>";
    block.node.replaceWith(createDivider(), paragraph);
    placeCaret(paragraph, "start");
    return true;
  }

  const emptyHeadingMatch = text.match(/^(#{1,3})\s$/);
  if (emptyHeadingMatch) {
    replaceBlock(block.node, `h${emptyHeadingMatch[1].length}`, "");
    return true;
  }

  const headingMatch = text.match(/^(#{1,3})\s+(.+)$/);
  if (headingMatch) {
    replaceBlock(block.node, `h${headingMatch[1].length}`, headingMatch[2]);
    return true;
  }

  const compactHeadingMatch = text.match(/^(#{1,3})([^#\s].*)$/);
  if (compactHeadingMatch) {
    replaceBlock(
      block.node,
      `h${compactHeadingMatch[1].length}`,
      compactHeadingMatch[2]
    );
    return true;
  }

  if (text === "- ") {
    replaceBlock(block.node, "ul", "<li><br></li>", true);
    return true;
  }

  if (text === "1. ") {
    replaceBlock(block.node, "ol", "<li><br></li>", true);
    return true;
  }

  if (text === "> ") {
    replaceBlock(block.node, "blockquote", "<br>", true);
    return true;
  }

  if (text === "[] " || text === "[ ] ") {
    replaceBlock(
      block.node,
      "p",
      '<label><input type="checkbox" /> <span><br></span></label>',
      true,
      { "data-notion-block": "todo" }
    );
    return true;
  }

  return false;
}

function getShortcutTarget(editor, range) {
  if (range.startContainer.nodeType === Node.TEXT_NODE) {
    if (range.startContainer.parentNode === editor) {
      return {
        node: range.startContainer,
        text: range.startContainer.textContent,
      };
    }

    const child = getEditorChild(editor, range.startContainer);
    return child
      ? {
          node: child,
          text: child.textContent,
        }
      : null;
  }

  if (range.startContainer === editor) {
    const child = editor.childNodes[range.startOffset - 1];
    if (!child) return null;

    return {
      node: child,
      text: child.textContent,
    };
  }

  const child = getEditorChild(editor, range.startContainer);
  return child
    ? {
        node: child,
        text: child.textContent,
      }
    : null;
}

function replaceBlock(block, tagName, content, useHtml = false, attributes = {}) {
  const nextBlock = document.createElement(tagName);

  Object.entries(attributes).forEach(([key, value]) => {
    nextBlock.setAttribute(key, value);
  });

  if (useHtml) {
    nextBlock.innerHTML = content;
  } else {
    nextBlock.textContent = content;
    if (!content) {
      nextBlock.innerHTML = "<br>";
    }
  }

  block.replaceWith(nextBlock);
  placeCaret(nextBlock, "end");
}

function createDivider() {
  const divider = document.createElement("hr");
  divider.setAttribute("data-notion-block", "divider");
  return divider;
}

function createParagraphsFromText(text) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => {
      const lines = paragraph
        .split(/\n/)
        .map((line) => escapeHtml(line))
        .join("<br>");
      return `<p data-notion-block="paragraph">${lines || "<br>"}</p>`;
    })
    .join("");
}

function findAdjacentFileCard(editor, range, key) {
  const child = getEditorChild(editor, range.startContainer);

  if (range.startContainer === editor) {
    const offset = range.startOffset;
    const node =
      key === "Backspace"
        ? previousChild(editor, offset)
        : nextChild(editor, offset);
    return getFileCard(node);
  }

  if (!child) return null;

  if (key === "Backspace" && isAtStartOfNode(child, range)) {
    return getFileCard(previousNode(child));
  }

  if (key === "Delete" && isAtEndOfNode(child, range)) {
    return getFileCard(nextNode(child));
  }

  return null;
}

function getEditorChild(editor, node) {
  let current = node.nodeType === Node.TEXT_NODE ? node.parentNode : node;

  while (current && current.parentNode !== editor) {
    current = current.parentNode;
  }

  return current && current.parentNode === editor ? current : null;
}

function previousNode(node) {
  let current = node?.previousSibling || node;

  while (current && isIgnorableText(current)) {
    current = current.previousSibling;
  }

  return current;
}

function nextNode(node) {
  let current = node?.nextSibling || node;

  while (current && isIgnorableText(current)) {
    current = current.nextSibling;
  }

  return current;
}

function previousChild(parent, offset) {
  let current = parent.childNodes[offset - 1];

  while (current && isIgnorableText(current)) {
    current = current.previousSibling;
  }

  return current;
}

function nextChild(parent, offset) {
  let current = parent.childNodes[offset];

  while (current && isIgnorableText(current)) {
    current = current.nextSibling;
  }

  return current;
}

function isIgnorableText(node) {
  return node.nodeType === Node.TEXT_NODE && !node.textContent.trim();
}

function getFileCard(node) {
  return node?.nodeType === Node.ELEMENT_NODE && node.matches("[data-file-id]")
    ? node
    : null;
}

function isAtStartOfNode(node, range) {
  const before = range.cloneRange();
  before.selectNodeContents(node);
  before.setEnd(range.startContainer, range.startOffset);
  return before.toString() === "";
}

function isAtEndOfNode(node, range) {
  const after = range.cloneRange();
  after.selectNodeContents(node);
  after.setStart(range.startContainer, range.startOffset);
  return after.toString() === "";
}

function getCaretFallback(editor, card, key) {
  const target =
    key === "Backspace"
      ? nextNode(card) || previousNode(card)
      : previousNode(card) || nextNode(card);

  if (target) return target;

  const paragraph = document.createElement("p");
  paragraph.innerHTML = "<br>";
  editor.append(paragraph);
  return paragraph;
}

function placeCaret(element, position) {
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(position === "start");

  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

function moveCaretToEnd(element) {
  element.focus();

  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);

  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
