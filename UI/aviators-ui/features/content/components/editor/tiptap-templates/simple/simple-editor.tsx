"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, EditorContext, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";

// --- Tiptap Core Extensions ---
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TextAlign } from "@tiptap/extension-text-align";
import { Typography } from "@tiptap/extension-typography";
import { Highlight } from "@tiptap/extension-highlight";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { FindAndReplace } from "@tiptap/extension-find-and-replace";
import { Selection } from "@tiptap/extensions";

// --- UI Primitives ---
import { Button } from "@/features/content/components/editor/tiptap-ui-primitive/button";
import { Spacer } from "@/features/content/components/editor/tiptap-ui-primitive/spacer";
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/features/content/components/editor/tiptap-ui-primitive/toolbar";

// --- Tiptap Node ---
import { ImageUploadNode } from "@/features/content/components/editor/tiptap-node/image-upload-node/image-upload-node-extension";
import { HorizontalRule } from "@/features/content/components/editor/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension";
import "@/features/content/components/editor/tiptap-node/blockquote-node/blockquote-node.scss";
import "@/features/content/components/editor/tiptap-node/code-block-node/code-block-node.scss";
import "@/features/content/components/editor/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss";
import "@/features/content/components/editor/tiptap-node/list-node/list-node.scss";
import "@/features/content/components/editor/tiptap-node/image-node/image-node.scss";
import "@/features/content/components/editor/tiptap-node/heading-node/heading-node.scss";
import "@/features/content/components/editor/tiptap-node/paragraph-node/paragraph-node.scss";

// --- Tiptap UI ---
import { HeadingDropdownMenu } from "@/features/content/components/editor/tiptap-ui/heading-dropdown-menu";
import { ImageUploadButton } from "@/features/content/components/editor/tiptap-ui/image-upload-button";
import { ListDropdownMenu } from "@/features/content/components/editor/tiptap-ui/list-dropdown-menu";
import { BlockquoteButton } from "@/features/content/components/editor/tiptap-ui/blockquote-button";
import { CodeBlockButton } from "@/features/content/components/editor/tiptap-ui/code-block-button";
import {
  ColorHighlightPopover,
  ColorHighlightPopoverContent,
  ColorHighlightPopoverButton,
} from "@/features/content/components/editor/tiptap-ui/color-highlight-popover";
import {
  LinkPopover,
  LinkContent,
  LinkButton,
} from "@/features/content/components/editor/tiptap-ui/link-popover";
import { MarkButton } from "@/features/content/components/editor/tiptap-ui/mark-button";
import { TextAlignButton } from "@/features/content/components/editor/tiptap-ui/text-align-button";
import { UndoRedoButton } from "@/features/content/components/editor/tiptap-ui/undo-redo-button";
import {
  SearchAndReplace,
  SearchAndReplaceButton,
} from "@/features/content/components/editor/tiptap-ui/search-and-replace";

// --- Icons ---
import { ArrowLeftIcon } from "@/features/content/components/editor/tiptap-icons/arrow-left-icon";
import { HighlighterIcon } from "@/features/content/components/editor/tiptap-icons/highlighter-icon";
import { LinkIcon } from "@/features/content/components/editor/tiptap-icons/link-icon";

// --- Hooks ---
import { useIsBreakpoint } from "@/features/content/hooks/editor/use-is-breakpoint";
import { useWindowSize } from "@/features/content/hooks/editor/use-window-size";
import { useCursorVisibility } from "@/features/content/hooks/editor/use-cursor-visibility";

// --- Components ---
import { ThemeToggle } from "@/features/content/components/editor/tiptap-templates/simple/theme-toggle";

// --- Lib ---
import {
  handleImageUpload,
  MAX_FILE_SIZE,
} from "@/features/content/utils/tiptap-utils";

// --- Styles ---
import "@/features/content/components/editor/tiptap-templates/simple/simple-editor.scss";

const SEARCH_AND_REPLACE_SCROLL_OPTIONS: ScrollIntoViewOptions = {
  block: "center",
};

const MainToolbarContent = ({
  onHighlighterClick,
  onLinkClick,
  onSearchAndReplaceClick,
  isSearchAndReplaceOpen,
  searchAndReplaceButtonRef,
  isMobile,
}: {
  onHighlighterClick: () => void;
  onLinkClick: () => void;
  onSearchAndReplaceClick: () => void;
  isSearchAndReplaceOpen: boolean;
  searchAndReplaceButtonRef: React.RefObject<HTMLButtonElement | null>;
  isMobile: boolean;
}) => {
  return (
    <>
      <Spacer />

      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu modal={false} levels={[1, 2, 3, 4]} />
        <ListDropdownMenu
          modal={false}
          types={["bulletList", "orderedList", "taskList"]}
        />
        <BlockquoteButton />
        <CodeBlockButton />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
        <MarkButton type="strike" />
        <MarkButton type="code" />
        <MarkButton type="underline" />
        {!isMobile ? (
          <ColorHighlightPopover />
        ) : (
          <ColorHighlightPopoverButton onClick={onHighlighterClick} />
        )}
        {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="superscript" />
        <MarkButton type="subscript" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TextAlignButton align="left" />
        <TextAlignButton align="center" />
        <TextAlignButton align="right" />
        <TextAlignButton align="justify" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <ImageUploadButton text="Add" />
      </ToolbarGroup>

      <Spacer />

      {isMobile && <ToolbarSeparator />}

      <ToolbarGroup>
        <SearchAndReplaceButton
          ref={searchAndReplaceButtonRef}
          aria-expanded={isSearchAndReplaceOpen}
          data-active-state={isSearchAndReplaceOpen ? "on" : "off"}
          onClick={onSearchAndReplaceClick}
        />
        <ThemeToggle />
      </ToolbarGroup>
    </>
  );
};

const MobileToolbarContent = ({
  type,
  onBack,
}: {
  type: "highlighter" | "link";
  onBack: () => void;
}) => (
  <>
    <ToolbarGroup>
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeftIcon className="tiptap-button-icon" />
        {type === "highlighter" ? (
          <HighlighterIcon className="tiptap-button-icon" />
        ) : (
          <LinkIcon className="tiptap-button-icon" />
        )}
      </Button>
    </ToolbarGroup>

    <ToolbarSeparator />

    {type === "highlighter" ? (
      <ColorHighlightPopoverContent />
    ) : (
      <LinkContent />
    )}
  </>
);

type SimpleEditorProps = {
  content?: JSONContent | null;
  readOnly?: boolean;
  onContentChange?: (content: JSONContent) => void;
};

interface ReadOnlyEditorProps {
  content: string | Record<string, any>; // Accepts HTML string or Tiptap JSON
}

export function ReadOnlyEditor({ content }: ReadOnlyEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: content,
    editable: false, // Disables editing and cursor focus
    immediatelyRender: false, // Prevents Next.js SSR hydration mismatches
    editorProps: {
      attributes: {
        // Optional: Add Tailwind CSS or custom styling classes here
        class: "prose prose-sm sm:prose-base focus:outline-none max-w-none",
      },
    },
  });

  if (!editor) {
    return null;
  }

  return (
    <div className="rounded-md border border-gray-200 p-4 bg-gray-50">
      <EditorContent editor={editor} />
    </div>
  );
}

export function SimpleEditor({
  content,
  onContentChange,
  readOnly = false,
}: SimpleEditorProps) {
  const isMobile = useIsBreakpoint();
  const { height } = useWindowSize();
  const [mobileView, setMobileView] = useState<"main" | "highlighter" | "link">(
    "main",
  );
  const [isSearchAndReplaceOpen, setIsSearchAndReplaceOpen] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const searchAndReplaceButtonRef = useRef<HTMLButtonElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    content: content ?? undefined,
    editable: !readOnly,
    onCreate: ({ editor }) => {
      if (!readOnly) onContentChange?.(editor.getJSON());
    },
    onUpdate: ({ editor }) => {
      if (!readOnly) onContentChange?.(editor.getJSON());
    },
    editorProps: {
      attributes: {
        autocomplete: "off",
        autocorrect: "off",
        autocapitalize: "off",
        "aria-label": readOnly
          ? "Read-only document content"
          : "Main content area, start typing to enter text.",
        class: "simple-editor",
      },
    },
    extensions: [
      StarterKit.configure({
        horizontalRule: false,
        link: {
          openOnClick: readOnly,
          enableClickSelection: !readOnly,
        },
      }),
      HorizontalRule,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight.configure({ multicolor: true }),
      Image,
      Typography,
      Superscript,
      Subscript,
      Selection,
      FindAndReplace.configure({
        searchDebounceMs: 500,
        injectCSS: false,
      }),

      ...(!readOnly
        ? [
            ImageUploadNode.configure({
              accept: "image/*",
              maxSize: MAX_FILE_SIZE,
              limit: 3,
              upload: handleImageUpload,
              onError: (error) => console.error("Upload failed:", error),
            }),
          ]
        : []),
      // ImageUploadNode.configure({
      //   accept: "image/*",
      //   maxSize: MAX_FILE_SIZE,
      //   limit: 3,
      //   upload: handleImageUpload,
      //   onError: (error) => console.error("Upload failed:", error),
      // }),
    ],
  });

  // 4. Sync editable state if the readOnly prop changes dynamically (e.g., an "Edit" button)
  useEffect(() => {
    if (editor && editor.isEditable === readOnly) {
      editor.setEditable(!readOnly);
    }
  }, [editor, readOnly]);

  useEffect(() => {
    if (!editor || content === undefined) return;

    editor.commands.setContent(
      content ?? { type: "doc", content: [{ type: "paragraph" }] },
      { emitUpdate: false },
    );
  }, [editor, content]);

  const rect = useCursorVisibility({
    editor,
    overlayHeight: toolbarRef.current?.getBoundingClientRect().height ?? 0,
  });

  useEffect(() => {
    if (!isMobile && mobileView !== "main") {
      setMobileView("main");
    }
  }, [isMobile, mobileView]);

  const openSearchAndReplace = useCallback(() => {
    setMobileView("main");
    setIsSearchAndReplaceOpen(true);
  }, []);

  const closeSearchAndReplace = useCallback(() => {
    setIsSearchAndReplaceOpen(false);
    searchAndReplaceButtonRef.current?.focus();
  }, []);

  const toggleSearchAndReplace = useCallback(() => {
    if (isSearchAndReplaceOpen) {
      closeSearchAndReplace();
      return;
    }

    openSearchAndReplace();
  }, [closeSearchAndReplace, isSearchAndReplaceOpen, openSearchAndReplace]);

  return (
    <div className="simple-editor-wrapper">
      <EditorContext.Provider value={{ editor }}>
        {!readOnly && (
          <Toolbar
            ref={toolbarRef}
            style={{
              ...(isMobile
                ? {
                    bottom: `calc(100% - ${height - rect.y}px)`,
                  }
                : {}),
            }}
          >
            {mobileView === "main" ? (
              <MainToolbarContent
                onHighlighterClick={() => setMobileView("highlighter")}
                onLinkClick={() => setMobileView("link")}
                onSearchAndReplaceClick={toggleSearchAndReplace}
                isSearchAndReplaceOpen={isSearchAndReplaceOpen}
                searchAndReplaceButtonRef={searchAndReplaceButtonRef}
                isMobile={isMobile}
              />
            ) : (
              <MobileToolbarContent
                type={mobileView === "highlighter" ? "highlighter" : "link"}
                onBack={() => setMobileView("main")}
              />
            )}
          </Toolbar>
        )}
        {!readOnly && (
          <SearchAndReplace
            className="simple-editor-search-and-replace"
            open={isSearchAndReplaceOpen}
            onOpen={openSearchAndReplace}
            onClose={closeSearchAndReplace}
            scrollIntoViewOptions={SEARCH_AND_REPLACE_SCROLL_OPTIONS}
          />
        )}

        <EditorContent
          editor={editor}
          role="presentation"
          className="simple-editor-content"
        />
      </EditorContext.Provider>
    </div>
  );
}
