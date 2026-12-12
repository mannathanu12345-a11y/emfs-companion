import { useRef } from "react";
import { Bold, Italic, List, ListOrdered, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { FormattedMessage } from "./telegram-preview";

export function TaskTextEditor({
  initialHtml,
  onChange,
}: {
  initialHtml: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const initial = useRef(initialHtml);
  const tools = [
    { label: "Bold", command: "bold", icon: Bold },
    { label: "Italic", command: "italic", icon: Italic },
    { label: "Bulleted list", command: "insertUnorderedList", icon: List },
    { label: "Numbered list", command: "insertOrderedList", icon: ListOrdered },
    { label: "Undo", command: "undo", icon: Undo2 },
  ];
  return (
    <div className="min-w-0 rounded-md border border-input bg-background">
      <div className="flex flex-wrap gap-1 border-b border-border p-1.5">
        {tools.map((tool) => (
          <Tooltip key={tool.command}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={tool.label}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  ref.current?.focus();
                  document.execCommand(tool.command);
                  if (ref.current) onChange(ref.current.innerHTML);
                }}
              >
                <tool.icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{tool.label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div
        ref={ref}
        role="textbox"
        aria-label="Post message"
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        className="message-format min-h-48 min-w-0 max-w-full whitespace-pre-wrap p-4 text-sm leading-7 [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring [&_*]:max-w-full"
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        onPaste={(event) => {
          event.preventDefault();
          document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
          if (ref.current) onChange(ref.current.innerHTML);
        }}
      >
        <FormattedMessage html={initial.current} />
      </div>
    </div>
  );
}
