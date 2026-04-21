"use client";

import { ChangeEvent, useEffect, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useInvoiceApp } from "@/components/invoice-app-provider";
import { PageHeader, SectionCard, StatusPill } from "@/components/ui";
import { formatCurrency, formatShortDate } from "@/lib/format";
import { DraftExtraction } from "@/lib/types";

async function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export default function ScanPage() {
  const { invoices, session, setDraft } = useInvoiceApp();
  const router = useRouter();
  const cameraInputId = useId();
  const fileInputId = useId();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [preferNativeCapture, setPreferNativeCapture] = useState(false);
  const [isPending, startTransition] = useTransition();
  const recentScans = [...invoices].sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate)).slice(0, 3);
  const extractionLocked = session.protection.extraction && (!session.configured || !session.authenticated);

  useEffect(() => {
    const userAgent = navigator.userAgent || "";
    const navigatorWithUserAgentData = navigator as Navigator & {
      userAgentData?: {
        mobile?: boolean;
      };
    };
    const mobileLike =
      /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(userAgent) ||
      // `mobile` is the most reliable signal when available.
      Boolean(navigatorWithUserAgentData.userAgentData?.mobile);

    setPreferNativeCapture(mobileLike);

    return () => {
      for (const track of streamRef.current?.getTracks() || []) {
        track.stop();
      }
    };
  }, []);

  const processFile = async (file: File) => {
    setError(null);
    setSelectedFileName(file.name);

    const dataUrl = await fileToDataUrl(file);
    setPreviewDataUrl(file.type.startsWith("image/") ? dataUrl : null);

    const response = await fetch("/api/extract", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        dataUrl,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      throw new Error(payload?.message || "Extraction failed. Check your Groq configuration and try again.");
    }

    const payload = (await response.json()) as { draft: DraftExtraction };
    setDraft({
      ...payload.draft,
      previewDataUrl: payload.draft.previewDataUrl || (file.type.startsWith("image/") ? dataUrl : undefined),
    });
    router.push("/review");
  };

  const handleFileSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    startTransition(() => {
      void processFile(file).catch((issue) => {
        setError(issue instanceof Error ? issue.message : "Unexpected extraction error.");
      });
    });

    event.target.value = "";
  };

  const closeCamera = () => {
    for (const track of streamRef.current?.getTracks() || []) {
      track.stop();
    }

    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
    setCameraLoading(false);
  };

  const openDesktopCamera = async () => {
    setError(null);

    if (!window.isSecureContext) {
      setError("Desktop camera access requires HTTPS or localhost. Use Browse files if this environment is not secure.");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not support direct desktop camera access. Use Browse files instead.");
      return;
    }

    try {
      setCameraLoading(true);
      setCameraOpen(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setError("Camera access was blocked or no desktop camera was found. Use Browse files if needed.");
      closeCamera();
    } finally {
      setCameraLoading(false);
    }
  };

  const captureDesktopPhoto = async () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("Camera preview is not ready yet. Try again in a moment.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    if (!context) {
      setError("Could not prepare the captured image.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.92);
    });

    if (!blob) {
      setError("Photo capture failed. Try again or use Browse files.");
      return;
    }

    const file = new File([blob], `billcurator-camera-${Date.now()}.jpg`, {
      type: "image/jpeg",
    });

    closeCamera();

    startTransition(() => {
      void processFile(file).catch((issue) => {
        setError(issue instanceof Error ? issue.message : "Unexpected extraction error.");
      });
    });
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Scan & upload"
        title="Document intake with one path for camera, files, and validated extraction."
        description="Camera-first on phones, live preview on desktop, and a direct hand-off into review without turning the browser into a privileged data client."
      />

      {extractionLocked ? (
        <section className="notice-card">
          <div>
            <p className="section-card__eyebrow">Secure action required</p>
            <h2 className="section-card__title">Live extraction is locked until you sign in.</h2>
          </div>
          <p className="soft-note">
            This environment has live extraction enabled. Unlock the protected workspace before sending invoice content to the extraction
            route.
          </p>
          <div className="cluster">
            <Link href="/login" className="button button--primary">
              Unlock workspace
            </Link>
            <Link href="/about" className="button button--ghost">
              Review architecture
            </Link>
          </div>
        </section>
      ) : null}

      <div className="upload-grid">
        <SectionCard title="Upload document" eyebrow="Step 01">
          <div className="page-stack">
            <div className="upload-zone">
              <p className="section-card__title">Place your bill on a flat surface or choose a file.</p>
              <p className="upload-zone__subtext">
                JPEG, PNG, and PDF are supported. Image files go through Groq vision. PDF files use text extraction first, then Groq for structured parsing.
              </p>
              <input
                id={cameraInputId}
                type="file"
                accept="image/*"
                capture="environment"
                className="visually-hidden-input"
                onChange={handleFileSelection}
                disabled={isPending || extractionLocked}
              />
              <input
                id={fileInputId}
                type="file"
                accept="image/png,image/jpeg,application/pdf"
                className="visually-hidden-input"
                onChange={handleFileSelection}
                disabled={isPending || extractionLocked}
              />
              <div className="upload-zone__actions">
                {preferNativeCapture ? (
                  <label
                    htmlFor={cameraInputId}
                    className={isPending || extractionLocked ? "button button--primary button--disabled" : "button button--primary"}
                    aria-disabled={isPending || extractionLocked}
                  >
                    Take a photo
                  </label>
                ) : (
                  <button
                    type="button"
                    className="button button--primary"
                    onClick={() => void openDesktopCamera()}
                    disabled={isPending || extractionLocked}
                  >
                    Open camera
                  </button>
                )}
                <label
                  htmlFor={fileInputId}
                  className={isPending || extractionLocked ? "button button--ghost button--disabled" : "button button--ghost"}
                  aria-disabled={isPending || extractionLocked}
                >
                  Browse files
                </label>
              </div>
              <ul className="tips-list">
                <li>Avoid shadows and hold the camera directly above the bill.</li>
                <li>Keep all corners visible for better line-item extraction.</li>
                <li>Every amount is normalized to EUR in the review step.</li>
                <li>On mobile Chrome, the primary button uses the browser’s native camera capture flow.</li>
                <li>On desktop, the primary button opens a live camera preview and captures a still photo.</li>
              </ul>
            </div>

            {error ? (
              <p className="soft-note soft-note--danger" role="status" aria-live="polite">
                {error}
              </p>
            ) : null}
            {isPending ? <StatusPill status="Processing" /> : null}
            {selectedFileName ? <p className="soft-note">Selected: {selectedFileName}</p> : null}
          </div>
        </SectionCard>

        <div className="page-stack">
          {cameraOpen ? (
            <SectionCard
              title="Camera capture"
              eyebrow="Desktop camera"
              action={
                <button type="button" className="button button--quiet" onClick={closeCamera}>
                  Close
                </button>
              }
            >
              <div className="camera-panel">
                <div className="camera-frame">
                  <video ref={videoRef} className="camera-frame__video" autoPlay playsInline muted />
                  {cameraLoading ? <div className="camera-frame__loading">Starting camera…</div> : null}
                </div>
                <div className="camera-panel__actions">
                  <button
                    type="button"
                    className="button button--primary"
                    onClick={() => void captureDesktopPhoto()}
                    disabled={cameraLoading || extractionLocked}
                  >
                    Capture photo
                  </button>
                  <label htmlFor={fileInputId} className="button button--ghost">
                    Use file picker instead
                  </label>
                </div>
              </div>
            </SectionCard>
          ) : null}

          <SectionCard title="Recent preview" eyebrow="Live intake">
            <div className="preview-panel">
              <div className="preview-frame">
                {previewDataUrl ? (
                  <img src={previewDataUrl} alt="Selected bill preview" loading="lazy" decoding="async" />
                ) : (
                  <p className="soft-note">Choose an image to preview it here. PDF uploads skip preview and go directly to extraction.</p>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Recent scans" eyebrow="Activity">
            <div className="list">
              {recentScans.length > 0 ? (
                recentScans.map((invoice) => (
                  <article key={invoice.id} className="list-row">
                    <div>
                      <p className="list-row__title">{invoice.vendorName}</p>
                      <p className="list-row__meta">
                        {formatShortDate(invoice.invoiceDate)} • {invoice.category}
                      </p>
                    </div>
                    <div className="list-row__value">
                      <p className="list-row__title">{formatCurrency(invoice.grossAmount)}</p>
                      <StatusPill status={invoice.status} />
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty-state empty-state--compact">
                  <p>No captured invoices yet. Use the upload panel to create the first review draft.</p>
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Capture guidance" eyebrow="Quality">
            <ul className="tips-list">
              <li>Flatten the paper, avoid low light, and crop tightly to the invoice edges.</li>
              <li>Use PDF uploads when you already have a digital bill and want cleaner text extraction.</li>
              <li>Sign in before capture when live extraction is protected in this environment.</li>
            </ul>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
