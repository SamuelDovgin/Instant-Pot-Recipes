"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import type { Version } from "../lib/recipes";
import { downloadFile } from "../lib/download-file";
import { Modal } from "./recipe-editor";

export function RecipePrint({ version, date, settings, offerNativePrint, onClose }: {
  version: Version;
  date: string;
  settings: string[];
  offerNativePrint: boolean;
  onClose: () => void;
}) {
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void import("../lib/recipe-pdf").then(({ recipePdf }) => recipePdf(version, date, settings)).then((pdf) => {
      if (cancelled) return;
      setCanShare(navigator.canShare?.({ files: [pdf] }) ?? false);
      setFile(pdf);
    }).catch(() => {
      if (!cancelled) setError("The PDF could not be prepared. Close this window and try again.");
    });
    return () => { cancelled = true; };
  }, [version, date, settings]);

  async function share() {
    if (!file) return;
    setSharing(true);
    setError("");
    try {
      await navigator.share({ files: [file], title: version.entry.title });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setError("Sharing is unavailable here. Download the PDF to open it and print.");
      }
    } finally {
      setSharing(false);
    }
  }

  return <Modal label="Print recipe" onClose={onClose}>
    <div className="modal-body print-dialog">
      <p><strong>{version.entry.title}</strong> · Version {version.number}</p>
      <p>Open the downloaded PDF to print, or choose Print from the PDF share menu if available.</p>
      <p role="status" className="print-status">{error || (!file ? "Preparing the PDF…" : "")}</p>
      <div className="print-options">
        {offerNativePrint && <button type="button" className="button primary" onClick={() => window.print()}><Printer size={17} /> Print</button>}
        {canShare && <button type="button" className="button primary" onClick={() => void share()} disabled={sharing}>Share PDF</button>}
        <button type="button" className="button secondary" onClick={() => file && downloadFile(file)} disabled={!file}>Download PDF</button>
      </div>
    </div>
  </Modal>;
}
