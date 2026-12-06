'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import GalleryVideo from './GalleryVideo';
import React, { useCallback, useRef, useState } from 'react';

// The viewer (and its spring engine) is only fetched once someone opens a
// photo, so the grid itself paints without paying for it.
const Lightbox = dynamic(() => import('./Lightbox'), { ssr: false });

function PhotoCard({ photo, index, onOpen, registerRef }) {
  return (
    <figure className="photo-card">
      <button
        type="button"
        onClick={() => onOpen(index)}
        aria-label={`View ${photo.title} larger`}
        className="photo-card-button"
      >
        <Image
          ref={(node) => registerRef(index, node)}
          src={photo.url}
          width={1200}
          height={800}
          sizes="(max-width: 600px) calc(100vw - 48px), (max-width: 1200px) 46vw, 540px"
          alt={photo.title}
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
          className="photo-card-image"
        />
      </button>
      <figcaption className="photo-card-caption">
        <span className="photo-card-title">{photo.title}</span>
        <span className="photo-card-meta">{photo.location}</span>
      </figcaption>
    </figure>
  );
}

export default function PhotoGallery({ items }) {
  const [openIndex, setOpenIndex] = useState(null);
  const photos = items?.filter(item => item.type !== 'video') ?? [];
  const videos = items?.filter(item => item.type === 'video') ?? [];
  // Spread both media types over the whole column flow, preserving their order.
  const mixedItems = [];
  let nextPhoto = 0;
  let nextVideo = 0;
  const total = photos.length + videos.length;
  for (let i = 0; i < total; i += 1) {
    const expectedVideos = Math.ceil(((i + 1) * videos.length) / total);
    mixedItems.push(nextVideo < expectedVideos ? videos[nextVideo++] : photos[nextPhoto++]);
  }
  const thumbRefs = useRef(new Map());

  const registerRef = useCallback((index, node) => {
    if (node) thumbRefs.current.set(index, node);
    else thumbRefs.current.delete(index);
  }, []);

  // Measured on demand rather than captured at open time: the page may have
  // scrolled, and paging through the set changes which thumbnail we belong to.
  const sourceRectFor = useCallback((index) => {
    const node = thumbRefs.current.get(index);
    if (!node) return null;
    const rect = node.getBoundingClientRect();
    // Off-screen thumbnails are not a place to fly back to.
    if (rect.bottom < 0 || rect.top > window.innerHeight) return null;
    return rect;
  }, []);

  // The thumbnail's intrinsic shape is the viewer's shape, same photo.
  const aspectFor = useCallback((index) => {
    const node = thumbRefs.current.get(index);
    if (!node?.naturalWidth || !node?.naturalHeight) return null;
    return node.naturalWidth / node.naturalHeight;
  }, []);

  if (!items?.length) return null;

  return (
    <>
      <div className="photo-grid" aria-label="Media gallery">
        {mixedItems.map((item) => item.type === 'video' ? (
          <figure className="photo-card" key={item.url}>
            <GalleryVideo src={item.url} title={item.title} />
            <figcaption className="photo-card-caption">
              <span className="photo-card-title">{item.title}</span>
              <span className="photo-card-meta">{item.location} · Video</span>
            </figcaption>
          </figure>
        ) : (
          <PhotoCard key={item.url} photo={item} index={photos.indexOf(item)} onOpen={setOpenIndex} registerRef={registerRef} />
        ))}
      </div>
      {openIndex !== null && (
        <Lightbox
          photos={photos}
          index={openIndex}
          sourceRectFor={sourceRectFor}
          aspectFor={aspectFor}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
