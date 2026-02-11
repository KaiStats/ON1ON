import { useState, useRef } from 'react';
import { useBreakpoint, useIsMobile, useIsTablet, useViewportSize, useOrientation, useIsTouchDevice } from '../../hooks/useResponsive';
import { useSwipe, useLongPress } from '../../lib/touchGestures';
import SwipeableListItem from '../../components/SwipeableListItem';
import PullToRefresh from '../../components/PullToRefresh';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import { Smartphone, Tablet, Monitor, Maximize, CheckCircle, XCircle } from 'lucide-react';

export default function MobileTest() {
  const breakpoint = useBreakpoint();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const viewport = useViewportSize();
  const orientation = useOrientation();
  const isTouchDevice = useIsTouchDevice();

  const [swipeDirection, setSwipeDirection] = useState('');
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [deletedItems, setDeletedItems] = useState<number[]>([]);

  const swipeTestRef = useRef<HTMLDivElement>(null);
  const longPressTestRef = useRef<HTMLDivElement>(null);

  useSwipe(swipeTestRef, {
    onSwipeLeft: () => setSwipeDirection('Left'),
    onSwipeRight: () => setSwipeDirection('Right'),
    onSwipeUp: () => setSwipeDirection('Up'),
    onSwipeDown: () => setSwipeDirection('Down'),
    threshold: 50
  });

  useLongPress(longPressTestRef, {
    onLongPress: () => {
      setLongPressTriggered(true);
      setTimeout(() => setLongPressTriggered(false), 2000);
    },
    delay: 500
  });

  const handleRefresh = async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshCount(prev => prev + 1);
  };

  const testItems = [
    { id: 1, title: 'Revenue Report #1', description: 'Swipe left to delete' },
    { id: 2, title: 'Revenue Report #2', description: 'Swipe left to delete' },
    { id: 3, title: 'Revenue Report #3', description: 'Swipe left to delete' }
  ];

  const getBreakpointIcon = () => {
    switch (breakpoint) {
      case 'mobile': return <Smartphone className="text-[#00FF88]" size={24} />;
      case 'tablet': return <Tablet className="text-[#00D9FF]" size={24} />;
      case 'desktop': return <Monitor className="text-[#FF006E]" size={24} />;
      case 'large': return <Maximize className="text-[#FFD700]" size={24} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a2e] text-white pb-20">
      <ResponsiveContainer maxWidth="2xl" className="py-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
          Mobile Responsiveness Test
        </h1>
        <p className="text-gray-400 mb-8">Testing touch interactions and responsive breakpoints</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              {getBreakpointIcon()}
              <span className="text-sm text-gray-400">Breakpoint</span>
            </div>
            <div className="text-2xl font-bold capitalize">{breakpoint}</div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[#00D9FF]">
                {isMobile ? <Smartphone size={24} /> : <Monitor size={24} />}
              </div>
              <span className="text-sm text-gray-400">Device</span>
            </div>
            <div className="text-2xl font-bold">
              {isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop'}
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[#00FF88]">
                {isTouchDevice ? <CheckCircle size={24} /> : <XCircle size={24} />}
              </div>
              <span className="text-sm text-gray-400">Touch</span>
            </div>
            <div className="text-2xl font-bold">
              {isTouchDevice ? 'Enabled' : 'Disabled'}
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-400">Viewport</span>
            </div>
            <div className="text-lg font-bold">
              {viewport.width} x {viewport.height}
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-400">Orientation</span>
            </div>
            <div className="text-2xl font-bold capitalize">{orientation}</div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-400">Pixel Ratio</span>
            </div>
            <div className="text-2xl font-bold">{window.devicePixelRatio}x</div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4">Swipe Gesture Test</h2>
            <div
              ref={swipeTestRef}
              className="bg-black/30 rounded-lg p-8 border-2 border-dashed border-[#00D9FF]/30 text-center min-h-[200px] flex items-center justify-center"
            >
              <div>
                <p className="text-gray-400 mb-4">Swipe in any direction</p>
                {swipeDirection && (
                  <div className="text-2xl font-bold text-[#00FF88]">
                    Swiped {swipeDirection}!
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4">Long Press Test</h2>
            <div
              ref={longPressTestRef}
              className={`bg-black/30 rounded-lg p-8 border-2 border-dashed ${
                longPressTriggered ? 'border-[#00FF88] bg-[#00FF88]/10' : 'border-[#00D9FF]/30'
              } text-center min-h-[150px] flex items-center justify-center transition-all duration-300`}
            >
              <div>
                <p className="text-gray-400 mb-4">Press and hold for 500ms</p>
                {longPressTriggered && (
                  <div className="text-2xl font-bold text-[#00FF88]">
                    Long Press Triggered!
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4">Pull to Refresh</h2>
            <div className="text-sm text-gray-400 mb-4">
              Pull down on mobile to refresh. Refreshed: {refreshCount} times
            </div>
            <PullToRefresh onRefresh={handleRefresh}>
              <div className="bg-black/30 rounded-lg p-8 min-h-[300px]">
                <p className="text-center text-gray-400">Pull down to refresh this content</p>
              </div>
            </PullToRefresh>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4">Swipeable List Items</h2>
            <div className="space-y-2">
              {testItems.filter(item => !deletedItems.includes(item.id)).map(item => (
                <SwipeableListItem
                  key={item.id}
                  onDelete={() => setDeletedItems(prev => [...prev, item.id])}
                  className="bg-black/30 rounded-lg p-4"
                >
                  <div>
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="text-sm text-gray-400">{item.description}</p>
                  </div>
                </SwipeableListItem>
              ))}
              {deletedItems.length === testItems.length && (
                <div className="text-center py-8">
                  <button
                    onClick={() => setDeletedItems([])}
                    className="px-6 py-3 bg-[#00FF88] text-black font-bold rounded-lg min-h-[48px] min-w-[120px]"
                  >
                    Reset Items
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4">Touch Target Test</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <button className="bg-[#00FF88] text-black font-bold rounded-lg min-h-[44px] min-w-[44px] p-3">
                44x44px
              </button>
              <button className="bg-[#00D9FF] text-black font-bold rounded-lg min-h-[48px] min-w-[48px] p-3">
                48x48px
              </button>
              <button className="bg-[#FF006E] text-white font-bold rounded-lg min-h-[56px] min-w-[56px] p-3">
                56x56px
              </button>
            </div>
            <p className="text-sm text-gray-400 mt-4">
              Minimum touch target: 44x44px (Apple) / 48x48px (Material Design)
            </p>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4">Responsive Grid Test</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="bg-black/30 rounded-lg p-6 text-center">
                  <div className="text-2xl font-bold text-[#00FF88]">#{i}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </div>
  );
}
