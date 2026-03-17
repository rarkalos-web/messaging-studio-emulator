import React from 'react';
import { CheckCircle, ShieldCheck, AlertCircle, ChevronLeft, Video, Phone, Plus, Image as ImageIcon, Mic, AppWindow, Wifi, Battery, SignalHigh } from 'lucide-react';
import { RCSPayload, RCSCardData } from '../types';

function IOSStatusBar() {
  return (
    <div className="absolute top-0 inset-x-0 h-12 flex items-start justify-between px-6 pt-3.5 text-[14px] font-semibold text-black z-50 pointer-events-none">
      <span className="w-14 text-center">10:42</span>
      <div className="flex items-center gap-1.5 w-14 justify-center">
        <SignalHigh className="w-4 h-4" />
        <Wifi className="w-4 h-4" />
        <Battery className="w-5 h-5" />
      </div>
    </div>
  );
}

function AndroidStatusBar() {
  return (
    <div className="absolute top-0 inset-x-0 h-7 flex items-center justify-between px-4 text-[12px] font-medium text-gray-800 z-50 pointer-events-none">
      <span>10:42</span>
      <div className="flex items-center gap-1.5">
        <Wifi className="w-3.5 h-3.5" />
        <SignalHigh className="w-3.5 h-3.5" />
        <Battery className="w-4 h-4" />
      </div>
    </div>
  );
}

interface RCSEmulatorProps {
  payload: RCSPayload;
  showSafeZone: boolean;
  onRestart?: () => void;
}

export default function RCSEmulator({ payload, showSafeZone, onRestart }: RCSEmulatorProps) {
  return (
    <div className="flex flex-col xl:flex-row gap-12 items-start justify-center w-full min-w-max">
      {/* Android Frame */}
      <div className="flex flex-col items-center gap-4">
        <h2 className="text-xl font-semibold text-gray-800 tracking-tight">Android (Google Messages)</h2>
        <div className="relative w-[380px] h-[800px] bg-black rounded-[3.5rem] shadow-2xl border-[8px] border-black shrink-0 overflow-hidden isolate">
          <div 
            className="absolute inset-0 bg-[#f4f4f5] rounded-[3rem] overflow-hidden flex flex-col font-sans isolate"
            style={{ maskImage: 'radial-gradient(white, black)', WebkitMaskImage: '-webkit-radial-gradient(white, black)' }}
          >
            {/* Camera Hole Punch */}
            <div className="absolute top-0 inset-x-0 h-7 flex justify-center z-50 pointer-events-none">
              <div className="w-4 h-4 mt-2 bg-black rounded-full"></div>
            </div>

            <AndroidStatusBar />

            {/* Android Header */}
            <div className="pt-12 pb-3 px-4 flex items-center justify-between bg-white border-b border-gray-100 shadow-sm z-10">
              <div className="flex items-center gap-3">
                <ChevronLeft className="w-6 h-6 text-gray-700" />
                <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                  {payload.avatarUrl && <img src={payload.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <span className="text-base font-semibold text-gray-900">{payload.senderName}</span>
                    {payload.verified && <ShieldCheck className="w-4 h-4 text-blue-600" />}
                  </div>
                  <span className="text-xs text-gray-500">RCS message</span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-gray-700">
                <Video className="w-5 h-5" />
                <Phone className="w-5 h-5" />
              </div>
            </div>

            {/* Android Message Thread */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 relative scrollbar-hide">
              <div className="text-xs text-center text-gray-400 my-2 font-medium">Today 10:42 AM</div>
              <AndroidView payload={payload} showSafeZone={showSafeZone} />
            </div>
            
            {/* Android Input Area */}
            <div className="p-4 bg-white border-t border-gray-100 z-10 flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-600 shrink-0">
                <Plus className="w-5 h-5" />
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-600 shrink-0">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div 
                className="flex-1 h-10 rounded-full bg-gray-100 border-transparent flex items-center px-4 text-gray-500 text-sm cursor-pointer hover:bg-gray-200 transition-colors"
                onClick={onRestart}
              >
                restart
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0b57d0] text-white shrink-0">
                <Mic className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* iOS Frame */}
      <div className="flex flex-col items-center gap-4">
        <h2 className="text-xl font-semibold text-gray-800 tracking-tight">iOS (Apple Messages)</h2>
        <div className="relative w-[380px] h-[800px] bg-black rounded-[3.5rem] shadow-2xl border-[8px] border-black shrink-0 overflow-hidden isolate">
          <div 
            className="absolute inset-0 bg-[#f4f4f5] rounded-[3rem] overflow-hidden flex flex-col font-sans isolate"
            style={{ maskImage: 'radial-gradient(white, black)', WebkitMaskImage: '-webkit-radial-gradient(white, black)' }}
          >
            {/* Dynamic Island */}
            <div className="absolute top-0 inset-x-0 h-8 flex justify-center z-50 pointer-events-none">
              <div className="w-[120px] h-8 bg-black rounded-b-3xl"></div>
            </div>

            <IOSStatusBar />

            {/* iOS Header */}
            <div className="pt-14 pb-3 px-4 flex items-center justify-between bg-[#f4f4f5]/80 backdrop-blur-xl border-b border-gray-200/50 z-10 mt-0">
              <div className="flex items-center gap-2">
                <ChevronLeft className="w-6 h-6 text-[#007AFF]" />
                <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden shrink-0">
                  {payload.avatarUrl && <img src={payload.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <span className="text-[17px] font-semibold text-black tracking-tight">{payload.senderName}</span>
                    {payload.verified && <CheckCircle className="w-3.5 h-3.5 text-gray-400 fill-gray-200" />}
                  </div>
                  <span className="text-[11px] text-gray-500 font-medium">iMessage</span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-[#007AFF]">
                <Video className="w-6 h-6" />
                <Phone className="w-5 h-5" />
              </div>
            </div>

            {/* iOS Message Thread */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 relative scrollbar-hide">
              <div className="text-[11px] text-center text-gray-400 my-2 font-medium">Today 10:42 AM</div>
              <IOSView payload={payload} showSafeZone={showSafeZone} />
            </div>
            
            {/* iOS Input Area */}
            <div className="p-4 bg-[#f4f4f5]/80 backdrop-blur-xl border-t border-gray-200/50 z-10 flex items-center gap-3">
              <div className="flex items-center justify-center text-gray-400 shrink-0">
                <Plus className="w-6 h-6" />
              </div>
              <div 
                className="flex-1 h-9 rounded-full bg-white border border-gray-300 shadow-sm flex items-center px-4 text-gray-400 text-[15px] cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={onRestart}
              >
                restart
              </div>
              <div className="flex items-center justify-center text-[#007AFF] shrink-0">
                <AppWindow className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-center text-[#007AFF] shrink-0">
                <Mic className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AndroidCard({ card, showSafeZone, isCarousel, onPrimaryAction }: { key?: React.Key, card: RCSCardData, showSafeZone: boolean, isCarousel: boolean, onPrimaryAction?: () => void }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const descHardLimit = card.description && card.description.length > 2000;
  const titleHardLimit = card.title && card.title.length > 80;
  const hasHardLimit = titleHardLimit || descHardLimit;
  const isTruncated = card.description && card.description.length > 120;

  return (
    <div className={`flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm ${isCarousel ? 'w-[85%] snap-start shrink-0' : 'w-full'}`}>
      {/* Media */}
      {card.mediaUrl && (
        <div className="relative w-full bg-gray-100 aspect-[4/3]">
          <img src={card.mediaUrl} alt="Media" className="w-full h-full object-cover" />
          {showSafeZone && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[75%] h-full border-2 border-emerald-400 bg-emerald-400/20 flex items-center justify-center">
                <span className="text-emerald-800 font-bold text-xs bg-white/80 px-2 py-1 rounded">4:3 Safe Zone</span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Text Content */}
      {(card.title || card.description) && (
        <div className="p-4 flex flex-col gap-1 relative">
          {hasHardLimit && (
            <div className="absolute top-2 right-2 z-20" title="Hard Limit Exceeded">
              <AlertCircle className="w-5 h-5 text-red-500 drop-shadow-md bg-white rounded-full" />
            </div>
          )}
          {card.title && (
            <h3 className={`text-base font-medium leading-tight flex items-start gap-1 ${titleHardLimit ? 'text-red-600' : 'text-gray-900'}`}>
              {card.title}
              {titleHardLimit && <span className="text-red-600 font-bold">!</span>}
            </h3>
          )}
          {card.description && (
            <div className="relative mt-1">
              <p className={`text-sm ${descHardLimit ? 'text-red-500' : 'text-gray-600'} ${!isExpanded && isTruncated ? 'line-clamp-3 overflow-hidden' : 'line-clamp-none overflow-visible'}`}>
                {card.description}
              </p>
              {isTruncated && (
                <button 
                  className="text-xs font-medium text-gray-500 mt-1 hover:text-gray-700"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? 'Show Less' : 'Read More'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Card Suggestions (Chips) */}
      {card.suggestions && card.suggestions.length > 0 && (
        <div className="p-3 pt-0 flex flex-wrap gap-2">
          {card.suggestions.map((sug, i) => (
            <button 
              key={i} 
              onClick={i === 0 ? onPrimaryAction : undefined}
              className="py-2 px-4 rounded-full border border-gray-300 text-[#0b57d0] text-sm font-medium hover:bg-[#f0f4f9] transition-colors"
            >
              {sug.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AndroidView({ payload, showSafeZone }: { payload: RCSPayload, showSafeZone: boolean }) {
  const [showCarousel, setShowCarousel] = React.useState(false);
  const isCarousel = payload.type === 'Carousel' && payload.cards.length > 1;
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [startX, setStartX] = React.useState(0);
  const [scrollLeft, setScrollLeft] = React.useState(0);

  const onMouseDown = (e: React.MouseEvent) => {
    if (!isCarousel || !scrollRef.current) return;
    setIsDragging(true);
    scrollRef.current.classList.remove('snap-x', 'snap-mandatory');
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const onMouseLeave = () => {
    if (!isDragging || !scrollRef.current) return;
    setIsDragging(false);
    scrollRef.current.classList.add('snap-x', 'snap-mandatory');
  };

  const onMouseUp = () => {
    if (!isDragging || !scrollRef.current) return;
    setIsDragging(false);
    scrollRef.current.classList.add('snap-x', 'snap-mandatory');
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el || !isCarousel) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [isCarousel]);

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Welcome Card (Standalone) */}
      {payload.cards.length > 0 && (
        <AndroidCard 
          card={payload.cards[0]} 
          showSafeZone={showSafeZone} 
          isCarousel={false} 
          onPrimaryAction={() => setShowCarousel(true)}
        />
      )}
      
      {/* Cards Container (Carousel for remaining cards) */}
      {payload.cards.length > 1 && showCarousel && (
        <div 
          ref={scrollRef}
          onMouseDown={onMouseDown}
          onMouseLeave={onMouseLeave}
          onMouseUp={onMouseUp}
          onMouseMove={onMouseMove}
          className="flex overflow-x-auto gap-2 pb-2 snap-x snap-mandatory scrollbar-hide cursor-grab active:cursor-grabbing scroll-smooth flex-nowrap"
        >
          {payload.cards.slice(1).map((card, idx) => (
            <AndroidCard key={idx + 1} card={card} showSafeZone={showSafeZone} isCarousel={true} />
          ))}
        </div>
      )}
      
      {/* Global Suggestions / Chips */}
      {payload.globalSuggestions && payload.globalSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {payload.globalSuggestions.map((sug, i) => (
            <button key={i} className="py-2 px-4 rounded-full border border-gray-300 bg-white text-[#0b57d0] text-sm font-medium shadow-sm hover:bg-[#f0f4f9] transition-colors">
              {sug.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IOSCard({ card, showSafeZone }: { key?: React.Key, card: RCSCardData, showSafeZone: boolean }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const titleHardLimit = card.title && card.title.length > 40;
  const descHardLimit = card.description && card.description.length > 2000;
  const hasHardLimit = card.title && card.title.length > 80 || descHardLimit;
  const isTruncated = card.description && card.description.length > 120;

  return (
    <div className="relative flex flex-col w-full bg-white/70 backdrop-blur-xl rounded-[22px] border border-white/40 overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
      {/* Alert Icon for Truncation Warnings */}
      {hasHardLimit && (
        <div className="absolute top-2 right-2 z-20" title="Hard Limit Exceeded">
          <AlertCircle className="w-6 h-6 text-red-500 drop-shadow-md bg-white rounded-full" />
        </div>
      )}

      {/* Media (Aggressive rounded corners on top) */}
      {card.mediaUrl && (
        <div className="relative w-full aspect-[4/3] bg-gray-100 overflow-hidden">
          <img src={card.mediaUrl} alt="Media" className="w-full h-full object-cover" />
          {showSafeZone && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[75%] h-full border-2 border-emerald-400 bg-emerald-400/20 flex items-center justify-center">
                <span className="text-emerald-800 font-bold text-xs bg-white/80 px-2 py-1 rounded">4:3 Safe Zone</span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Text Content */}
      {(card.title || card.description) && (
        <div className="p-4 flex flex-col gap-1">
          {card.title && (
            <h3 className={`text-[17px] font-semibold leading-tight tracking-tight flex items-start gap-1 ${titleHardLimit ? 'text-red-600' : 'text-black'}`}>
              {card.title.length > 40 ? card.title.substring(0, 40) + '...' : card.title}
              {titleHardLimit && <span className="text-red-600 font-bold">!</span>}
            </h3>
          )}
          {card.description && (
            <div className={`text-[15px] text-gray-600 mt-1 leading-snug ${descHardLimit ? 'text-red-500/80' : ''}`}>
              <p className={`${!isExpanded && isTruncated ? 'line-clamp-3 overflow-hidden' : 'line-clamp-none overflow-visible'}`}>
                {card.description}
              </p>
              {isTruncated && (
                <button 
                  className="text-[#007AFF] font-medium mt-0.5" 
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? 'Show Less' : 'Read More'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Stacked Action Buttons */}
      {card.suggestions && card.suggestions.length > 0 && (
        <div className="flex flex-col border-t border-gray-200/60">
          {card.suggestions.map((sug, i) => (
            <button key={i} className={`w-full py-3.5 px-4 text-[#007AFF] text-[17px] font-medium flex justify-center items-center ${i !== 0 ? 'border-t border-gray-200/60' : ''} hover:bg-black/5 transition-colors`}>
              {sug.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IOSView({ payload, showSafeZone }: { payload: RCSPayload, showSafeZone: boolean }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const isCarousel = payload.type === 'Carousel' && payload.cards.length > 1;

  if (isCarousel && !isExpanded) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <div className="relative w-full cursor-pointer mb-4" onClick={() => setIsExpanded(true)}>
          {/* Stack effect */}
          <div className="absolute top-4 left-4 right-4 bottom-[-16px] bg-white/40 backdrop-blur-md rounded-[22px] border border-white/20 shadow-sm z-0 scale-95 origin-bottom"></div>
          <div className="absolute top-2 left-2 right-2 bottom-[-8px] bg-white/60 backdrop-blur-md rounded-[22px] border border-white/30 shadow-sm z-10 scale-[0.97] origin-bottom"></div>
          
          <div className="relative z-20">
            <IOSCard card={payload.cards[0]} showSafeZone={showSafeZone} />
          </div>
          
          <div className="absolute bottom-4 right-4 z-30 bg-white/90 backdrop-blur-md text-[#007AFF] text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm border border-white/50">
            View All ({payload.cards.length})
          </div>
        </div>
        
        {/* Global Suggestions */}
        {payload.globalSuggestions && payload.globalSuggestions.length > 0 && (
          <div className="flex flex-col w-full bg-white/70 backdrop-blur-xl rounded-[22px] border border-white/40 overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.04)] mt-2">
            {payload.globalSuggestions.map((sug, i) => (
              <button key={i} className={`w-full py-3.5 px-4 text-[#007AFF] text-[17px] font-medium flex justify-center items-center ${i !== 0 ? 'border-t border-gray-200/60' : ''} hover:bg-black/5 transition-colors`}>
                {sug.text}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Vertical Stack (MANDATORY for iOS) */}
      {payload.cards.map((card, idx) => (
        <IOSCard key={idx} card={card} showSafeZone={showSafeZone} />
      ))}

      {/* Global Suggestions for iOS (Stacked Buttons) */}
      {payload.globalSuggestions && payload.globalSuggestions.length > 0 && (
        <div className="flex flex-col w-full bg-white/70 backdrop-blur-xl rounded-[22px] border border-white/40 overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.04)] mt-2">
          {payload.globalSuggestions.map((sug, i) => (
            <button key={i} className={`w-full py-3.5 px-4 text-[#007AFF] text-[17px] font-medium flex justify-center items-center ${i !== 0 ? 'border-t border-gray-200/60' : ''} hover:bg-black/5 transition-colors`}>
              {sug.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
