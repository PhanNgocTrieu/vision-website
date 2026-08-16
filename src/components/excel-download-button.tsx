"use client";

import { Button } from "@/components/ui/button";

export const ExcelDownloadButton = ({
  label,
  filename,
  load,
}: {
  label: string;
  filename: string;
  load: () => Promise<string>;
}) => (
  <Button
    type="button"
    variant="outline"
    className="h-11"
    onClick={async () => {
      const base64 = await load();
      if (!base64) {
        return;
      }
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const blob = new Blob([bytes], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    }}
  >
    {label}
  </Button>
);
