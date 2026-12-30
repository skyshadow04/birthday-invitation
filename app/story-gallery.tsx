"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type GalleryImage = {
  pathname: string;
  url: string;
};

type GalleryResponse = {
  error?: string;
  images?: GalleryImage[];
};

export default function StoryGallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectedImage = selectedIndex === null ? null : images[selectedIndex];
  const visibleStackImages = images.slice(-5);
  const visibleStackStart = images.length - visibleStackImages.length;
  const visibleStackCenter = (visibleStackImages.length - 1) / 2;

  useEffect(() => {
    const controller = new AbortController();

    async function loadImages() {
      try {
        const response = await fetch("/api/gallery", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json() as GalleryResponse;

        if (!response.ok) {
          throw new Error(result.error ?? "Could not load the family photo gallery.");
        }
        if (!Array.isArray(result.images)) {
          throw new Error("The family photo gallery returned an invalid response.");
        }

        setImages(result.images);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Could not load the family photo gallery.", error);
        setErrorMessage(error instanceof Error ? error.message : "Could not load the family photo gallery.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadImages();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (selectedIndex === null && dialog.open) {
      dialog.close();
    } else if (selectedIndex !== null && !dialog.open) {
      dialog.showModal();
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (selectedIndex === null || images.length < 2) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectedIndex(null);
        if (dialogRef.current?.open) {
          dialogRef.current.close();
        }
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSelectedIndex((current) =>
          current === null ? current : (current - 1 + images.length) % images.length,
        );
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setSelectedIndex((current) =>
          current === null ? current : (current + 1) % images.length,
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length, selectedIndex]);

  function closeSlideshow() {
    setSelectedIndex(null);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }

  return (
    <div className="story-gallery-column">
      <div className="story-gallery-heading">
        <span>Family photo album</span>
        <span>{isLoading ? "Loading" : `${images.length} photos`}</span>
      </div>

      {isLoading ? (
        <p className="story-gallery-message" role="status">Loading family photos…</p>
      ) : errorMessage ? (
        <p className="story-gallery-message story-gallery-error" role="alert">{errorMessage}</p>
      ) : images.length === 0 ? (
        <p className="story-gallery-message" role="status">No photos were found in the homepage image folder.</p>
      ) : (
        <div className="story-photo-stack" role="group" aria-label="Select a family photo">
          {visibleStackImages.map((image, stackIndex) => {
            const index = visibleStackStart + stackIndex;

            return (
              <button
                className="story-photo-stack-item"
                type="button"
                key={image.pathname}
                aria-label={`Open family photo ${index + 1} of ${images.length}`}
                style={{
                  top: `${stackIndex * 12}px`,
                  left: `calc(6% + ${stackIndex * 2}px)`,
                  transform: `rotate(${(stackIndex - visibleStackCenter) * 1.5}deg)`,
                  zIndex: stackIndex + 1,
                }}
                onClick={() => setSelectedIndex(index)}
              >
                <Image
                  src={image.url}
                  alt={`Family memory ${index + 1}`}
                  fill
                  sizes="(max-width: 760px) 80vw, 40vw"
                  unoptimized
                />
                <span className="story-gallery-item-number">{String(index + 1).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="story-lightbox"
        aria-label="Family photo slideshow"
        onClose={() => setSelectedIndex(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeSlideshow();
          }
        }}
      >
        {selectedImage && selectedIndex !== null && (
          <div className="story-lightbox-content">
            <div className="story-lightbox-toolbar">
              <span>Family memories</span>
              <span>{selectedIndex + 1} / {images.length}</span>
              <button type="button" className="story-lightbox-close" onClick={closeSlideshow} aria-label="Close slideshow">
                Close <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="story-lightbox-image">
              <Image
                src={selectedImage.url}
                alt={`Family memory ${selectedIndex + 1}`}
                fill
                sizes="90vw"
                priority
                unoptimized
              />
            </div>
            <div className="story-lightbox-controls">
              <button
                type="button"
                onClick={() => setSelectedIndex((selectedIndex - 1 + images.length) % images.length)}
                aria-label="Previous photo"
                disabled={images.length < 2}
              >
                <span aria-hidden="true">←</span> Previous
              </button>
              <button
                type="button"
                onClick={() => setSelectedIndex((selectedIndex + 1) % images.length)}
                aria-label="Next photo"
                disabled={images.length < 2}
              >
                Next <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
