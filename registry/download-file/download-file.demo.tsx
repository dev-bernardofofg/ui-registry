import { DownloadIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { useDownloadFile } from "@/hooks/use-download-file";

import { DOWNLOAD_CARDS } from "./download-file.demo.constant";
import type { IDownloadCardProps } from "./download-file.demo.interface";

function DownloadCard({ title, label, input }: IDownloadCardProps) {
  const [requests, setRequests] = useState(0);
  const { download, isDownloading, error } = useDownloadFile();

  const handleClick = () =>
    download({
      ...input,
      request: () => {
        setRequests((count) => count + 1);
        return input.request();
      },
    });

  return (
    <DemoState title={title}>
      <Button
        type="button"
        variant="outline"
        className="self-start aria-disabled:opacity-50"
        aria-disabled={isDownloading}
        onClick={handleClick}
      >
        {isDownloading ? (
          <Spinner role="presentation" aria-hidden />
        ) : (
          <DownloadIcon aria-hidden />
        )}
        {label}
      </Button>
      <p role="alert" className="text-sm text-destructive">
        {error?.message}
      </p>
      <DemoOutput label={`Chamadas: ${label}`} value={requests} />
    </DemoState>
  );
}

export function Demo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {DOWNLOAD_CARDS.map((card) => (
        <DownloadCard key={card.title} {...card} />
      ))}
    </div>
  );
}
