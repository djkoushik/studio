
'use client';

import * as React from 'react';
import Autoplay from 'embla-carousel-autoplay';

import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';

const styles = [
  'font-bold text-primary',
  'italic text-secondary-foreground',
  'underline decoration-wavy text-accent-foreground',
  'tracking-widest uppercase',
  'font-serif text-destructive',
  'font-mono',
  'bg-primary text-primary-foreground rounded-md px-2',
  'ring-2 ring-destructive rounded-sm px-1',
  'font-black tracking-tighter',
  'line-through decoration-primary',
];

export default function BusinessNameTicker({ businessName }: { businessName: string }) {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  return (
    <div className="overflow-hidden">
        <Carousel
        opts={{
            align: 'start',
            loop: true,
        }}
        plugins={[plugin.current]}
        className="w-full max-w-xs sm:max-w-sm md:max-w-md"
        >
        <CarouselContent className="-ml-2">
            {Array.from({ length: 20 }).map((_, index) => {
                // Cycle through the styles
                const style = styles[index % styles.length];
                return (
                    <CarouselItem key={index} className="pl-4 basis-auto">
                        <div className="p-2">
                            <span className={`text-lg ${style}`}>{businessName}</span>
                        </div>
                    </CarouselItem>
                )
            })}
        </CarouselContent>
        </Carousel>
    </div>
  );
}
