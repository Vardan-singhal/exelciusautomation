"use client";

import { useRef } from "react";
import Image from "./SiteImage";

type ReportImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export default function ProductReportArticle({ html, report }: { html: string; report: ReportImage }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <article
        className="legacy-content"
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={event => {
          if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          const link = event.target instanceof Element && event.target.closest("a[data-product-report]");
          const modal = dialog.current;
          if (!link || typeof modal?.showModal !== "function") return;
          event.preventDefault();
          modal.showModal();
        }}
      />
      <dialog ref={dialog} id="product-report-dialog" className="product-report-dialog" aria-labelledby="product-report-title">
        <div className="product-report-dialog-header">
          <h2 id="product-report-title">NABL Test Report Summary</h2>
          <form method="dialog">
            <button type="submit">Close</button>
          </form>
        </div>
        <Image {...report} />
      </dialog>
    </>
  );
}
