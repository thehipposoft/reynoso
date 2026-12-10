'use client'
import { useState } from 'react';
import Image from 'next/image';
import LightboxModal from '../LightBox';

type ImageType = {
    url: string,
    alt: string
}

type GallerySliderProps = {
    images: ImageType[];
}

const MAX_VISIBLES = 4;

// Ya no es un slider (el nombre del archivo es historico): una imagen
// destacada arriba y hasta 3 más chicas debajo, contenidas al mismo ancho
// que el resto de la página. El resto de las fotos (si hay más de 4) solo
// se ven navegando el lightbox, que se mantiene igual al hacer click.
export default function SwiperGallery({images}:GallerySliderProps) {

    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    const openLightbox = (index: number) => {
        setLightboxIndex(index);
        setLightboxOpen(true);
    };

    if (images.length === 0) return null;

    const [destacada, ...resto] = images.slice(0, MAX_VISIBLES);

    return (
        <>
            <div className="w-[90vw] lg:w-[1250px] mx-auto">
                <div
                    className="relative w-full h-[220px] sm:h-[320px] lg:h-[420px] overflow-hidden group cursor-pointer"
                    onClick={() => openLightbox(0)}
                >
                    <div className="absolute left-0 top-0 w-full h-full bg-black/10 group-hover:opacity-0 duration-500 z-10" />
                    <Image
                        src={destacada.url}
                        alt={destacada.alt}
                        fill
                        priority
                        sizes="(min-width: 1024px) 1250px, 90vw"
                        className="object-cover group-hover:scale-105 duration-700"
                    />
                </div>

                {resto.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1 mt-1">
                        {resto.map((slide, index) => (
                            <div
                                key={index}
                                className="relative h-[140px] sm:h-[170px] lg:h-[200px] overflow-hidden group cursor-pointer"
                                onClick={() => openLightbox(index + 1)}
                            >
                                <div className="absolute left-0 top-0 w-full h-full bg-black/10 group-hover:opacity-0 duration-500 z-10" />
                                <Image
                                    src={slide.url}
                                    alt={slide.alt}
                                    fill
                                    sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 90vw"
                                    className="object-cover group-hover:scale-105 duration-500"
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {lightboxOpen && (
                <LightboxModal
                    images={images}
                    currentIndex={lightboxIndex}
                    onClose={() => setLightboxOpen(false)}
                    setIndex={(i) => setLightboxIndex(i)}
                />
            )}
        </>
    );
}
