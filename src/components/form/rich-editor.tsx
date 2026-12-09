"use client";

import { useState } from "react";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  RemoveFormatting,
  TextQuote,
  Underline,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";

function ToolbarButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Keep the text selection while clicking a toolbar button.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "grid size-8 cursor-pointer place-items-center rounded-lg transition disabled:cursor-default disabled:opacity-35",
        active
          ? "bg-brand-100 text-brand-700"
          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
      )}
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-1 h-5 w-px bg-zinc-200" />;

/**
 * Rich text field. The HTML is mirrored into a hidden input so it is posted
 * with the surrounding form; the server sanitises it before saving.
 */
export function RichEditor({
  name,
  label,
  initialHtml,
  placeholder,
  invalid,
  minHeight = "9rem",
}: {
  name: string;
  label: string;
  initialHtml: string;
  placeholder?: string;
  invalid?: boolean;
  minHeight?: string;
}) {
  const [html, setHtml] = useState(initialHtml);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: initialHtml,
    // Rendered after hydration; avoids a server/client markup mismatch.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "rich rich-editor",
        dir: "rtl",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            h2: editor.isActive("heading", { level: 2 }),
            h3: editor.isActive("heading", { level: 3 }),
            bullet: editor.isActive("bulletList"),
            ordered: editor.isActive("orderedList"),
            quote: editor.isActive("blockquote"),
            link: editor.isActive("link"),
            canUndo: editor.can().undo(),
            canRedo: editor.can().redo(),
          }
        : null,
  });

  function editLink() {
    if (!editor) return;
    const current = (editor.getAttributes("link").href as string | undefined) ?? "";
    const input = window.prompt("نشانی پیوند را وارد کنید (برای حذف، خالی بگذارید):", current);
    if (input === null) return;
    const url = input.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!url) {
      chain.unsetLink().run();
    } else {
      chain
        .setLink({ href: /^(https?:|mailto:|tel:)/i.test(url) ? url : `https://${url}` })
        .run();
    }
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-surface shadow-sm transition focus-within:ring-4",
        invalid
          ? "border-red-300 focus-within:border-red-600 focus-within:ring-red-500/15"
          : "border-zinc-200 focus-within:border-brand-500 focus-within:ring-brand-500/15",
      )}
    >
      <div className="flex flex-wrap items-center gap-0.5 border-b border-zinc-200 bg-zinc-50 px-2 py-1.5">
        <ToolbarButton label="پررنگ" active={state?.bold} onClick={() => editor?.chain().focus().toggleBold().run()}>
          <Bold className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="مورب" active={state?.italic} onClick={() => editor?.chain().focus().toggleItalic().run()}>
          <Italic className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="زیرخط" active={state?.underline} onClick={() => editor?.chain().focus().toggleUnderline().run()}>
          <Underline className="size-4" />
        </ToolbarButton>
        <Divider />
        <ToolbarButton label="عنوان بزرگ" active={state?.h2} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="عنوان کوچک" active={state?.h3} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="size-4" />
        </ToolbarButton>
        <Divider />
        <ToolbarButton label="فهرست نشانه‌دار" active={state?.bullet} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
          <List className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="فهرست شماره‌دار" active={state?.ordered} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
          <ListOrdered className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="نقل‌قول" active={state?.quote} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>
          <TextQuote className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="پیوند" active={state?.link} onClick={editLink}>
          <Link2 className="size-4" />
        </ToolbarButton>
        <Divider />
        <ToolbarButton
          label="حذف قالب‌بندی"
          onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
        >
          <RemoveFormatting className="size-4" />
        </ToolbarButton>
        <span className="flex-1" />
        <ToolbarButton label="واگرد" disabled={!state?.canUndo} onClick={() => editor?.chain().focus().undo().run()}>
          <Undo2 className="size-4 -scale-x-100" />
        </ToolbarButton>
        <ToolbarButton label="ازنو" disabled={!state?.canRedo} onClick={() => editor?.chain().focus().redo().run()}>
          <Redo2 className="size-4 -scale-x-100" />
        </ToolbarButton>
      </div>

      <div
        className="cursor-text px-4 py-3"
        style={{ minHeight }}
        onClick={() => editor?.commands.focus()}
      >
        <EditorContent editor={editor} />
      </div>

      <input type="hidden" name={name} value={html} />
    </div>
  );
}
