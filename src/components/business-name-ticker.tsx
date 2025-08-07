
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
];

export default function BusinessNameTicker({ businessName }: { businessName: string }) {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  return (
    <div className="bg-muted/50 border-b">
        <Carousel
        opts={{
            align: 'start',
            loop: true,
        }}
        plugins={[plugin.current]}
        className="w-full"
        >
        <CarouselContent className="-ml-2">
            {Array.from({ length: 12 }).map((_, index) => {
                // Cycle through the styles
                const style = styles[index % styles.length];
                return (
                    <CarouselItem key={index} className="pl-4 basis-auto">
                        <div className="p-2">
                            <span className={`text-sm ${style}`}>{businessName}</span>
                        </div>
                    </CarouselItem>
                )
            })}
        </CarouselContent>
        </Carousel>
    </div>
  );
}
