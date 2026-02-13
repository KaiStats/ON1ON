import { Play, Star, Quote, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { LazyImage } from '../lib/lazyLoad';

interface Testimonial {
  name: string;
  business: string;
  location: string;
  videoThumbnail: string;
  videoUrl: string;
  quote: string;
  result: string;
  rating: number;
}

// Convert YouTube/Vimeo URLs to embed format
function getEmbedUrl(url: string): string {
  // YouTube
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    const videoId = url.includes('youtu.be')
      ? url.split('youtu.be/')[1]?.split('?')[0]
      : new URLSearchParams(new URL(url).search).get('v');
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
  }

  // Vimeo
  if (url.includes('vimeo.com')) {
    const videoId = url.split('vimeo.com/')[1]?.split('?')[0];
    return `https://player.vimeo.com/video/${videoId}?autoplay=1`;
  }

  // Direct video URL (mp4, webm, etc.)
  return url;
}

export default function VideoTestimonialsSection() {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  // Close modal on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedVideo(null);
    };

    if (selectedVideo) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedVideo]);

  const testimonials: Testimonial[] = [
    {
      name: 'Maria Rodriguez',
      business: 'Taco Tornado',
      location: 'Downtown Vegas',
      videoThumbnail: 'https://images.pexels.com/photos/3768894/pexels-photo-3768894.jpeg?auto=compress&cs=tinysrgb&w=800',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Replace with actual testimonial video
      quote: 'ON1ON found $18K in lost revenue in my first month. The permit predictions alone saved me from three violations.',
      result: '$18K recovered in 30 days',
      rating: 5
    },
    {
      name: 'James Chen',
      business: 'Dragon Grille',
      location: 'The Strip',
      videoThumbnail: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=800',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Replace with actual testimonial video
      quote: 'I was skeptical at first, but the AI showed me I was parking in the wrong spots. Revenue up 34% in two months.',
      result: '34% revenue increase',
      rating: 5
    },
    {
      name: 'Sarah Johnson',
      business: 'BBQ Bliss',
      location: 'Arts District',
      videoThumbnail: 'https://images.pexels.com/photos/3184183/pexels-photo-3184183.jpeg?auto=compress&cs=tinysrgb&w=800',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Replace with actual testimonial video
      quote: 'The pricing optimization alone paid for the subscription 10x over. This is a game-changer for food truck owners.',
      result: '$12K additional monthly revenue',
      rating: 5
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#1a1a2e] via-[#0a0a0a] to-[#1a1a2e] py-20 px-4">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 217, 255, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-[#00D9FF]/10 border border-[#00D9FF]/30 rounded-full px-6 py-2 mb-4">
            <Play className="text-[#00D9FF]" size={20} />
            <span className="text-[#00D9FF] font-bold text-sm">REAL OPERATORS, REAL RESULTS</span>
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Hear From <span className="text-[#00FF88]">Vegas Operators</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Don't just take our word for it. See what Vegas food truck operators are saying about ON1ON.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-2xl overflow-hidden hover:border-[#00D9FF]/60 hover:shadow-[0_0_40px_rgba(0,217,255,0.3)] transition-all duration-300 group"
            >
              <div className="relative aspect-video overflow-hidden">
                <LazyImage
                  src={testimonial.videoThumbnail}
                  alt={`${testimonial.name} - ${testimonial.business} testimonial`}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-300"></div>
                <button
                  onClick={() => setSelectedVideo(testimonial.videoUrl)}
                  className="absolute inset-0 flex items-center justify-center"
                  aria-label={`Play video testimonial from ${testimonial.name}`}
                >
                  <div className="w-16 h-16 bg-[#00FF88] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-[0_0_30px_rgba(0,255,136,0.6)]">
                    <Play className="text-black ml-1" size={28} fill="currentColor" />
                  </div>
                </button>
                <div className="absolute top-4 right-4 flex gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="text-[#FFD700]" size={16} fill="currentColor" />
                  ))}
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <Quote className="text-[#00D9FF] flex-shrink-0" size={24} />
                  <p className="text-gray-300 text-sm italic leading-relaxed">
                    {testimonial.quote}
                  </p>
                </div>

                <div className="border-t border-gray-700 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="text-white font-bold text-lg">{testimonial.name}</h4>
                      <p className="text-gray-400 text-sm">{testimonial.business}</p>
                      <p className="text-gray-500 text-xs">{testimonial.location}</p>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 border border-[#00FF88]/30 rounded-lg px-4 py-2">
                    <p className="text-[#00FF88] font-bold text-sm text-center">
                      {testimonial.result}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88] rounded-2xl p-8 text-center">
          <h3 className="text-2xl sm:text-3xl font-black text-white mb-4">
            Join 127 Successful Vegas Operators
          </h3>
          <p className="text-gray-300 text-lg mb-6">
            Average operator finds <span className="text-[#00FF88] font-bold">$14,000+</span> in revenue opportunities within their first month
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <div className="bg-[#0a0a0a]/50 rounded-lg px-6 py-3 border border-[#00FF88]/20">
              <div className="text-2xl font-black text-[#00FF88] mb-1">4.9/5</div>
              <div className="text-gray-400 text-xs">Average Rating</div>
            </div>
            <div className="bg-[#0a0a0a]/50 rounded-lg px-6 py-3 border border-[#00D9FF]/20">
              <div className="text-2xl font-black text-[#00D9FF] mb-1">92%</div>
              <div className="text-gray-400 text-xs">Sign Up Rate</div>
            </div>
            <div className="bg-[#0a0a0a]/50 rounded-lg px-6 py-3 border border-[#FFD700]/20">
              <div className="text-2xl font-black text-[#FFD700] mb-1">$1.2M+</div>
              <div className="text-gray-400 text-xs">Total Recovered</div>
            </div>
          </div>
        </div>
      </div>

      {selectedVideo && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedVideo(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Video testimonial"
        >
          <button
            onClick={() => setSelectedVideo(null)}
            className="absolute top-4 right-4 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110 z-10"
            aria-label="Close video"
          >
            <X size={24} />
          </button>

          <div
            className="relative max-w-5xl w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(0,217,255,0.4)] border border-[#00D9FF]/30"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedVideo.includes('youtube.com') || selectedVideo.includes('youtu.be') || selectedVideo.includes('vimeo.com') ? (
              <iframe
                src={getEmbedUrl(selectedVideo)}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Video testimonial"
              />
            ) : (
              <video
                src={selectedVideo}
                className="w-full h-full"
                controls
                autoPlay
                controlsList="nodownload"
              />
            )}
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-400 text-sm flex items-center gap-2">
            <span>Press</span>
            <kbd className="px-2 py-1 bg-white/10 rounded text-white">ESC</kbd>
            <span>or click outside to close</span>
          </div>
        </div>
      )}
    </section>
  );
}
