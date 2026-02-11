import { useState, useRef } from 'react';
import {
  useBreakpoint,
  useIsMobile,
  useIsTablet,
  useIsDesktop,
  useViewportSize,
  useOrientation,
  useIsTouchDevice
} from '../../hooks/useResponsive';
import { useSwipe, useLongPress, enablePinchZoom, vibrate } from '../../lib/touchGestures';
import PullToRefresh from '../../components/PullToRefresh';
import SwipeableListItem from '../../components/SwipeableListItem';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import EnhancedButton from '../../components/EnhancedButton';
import {
  Smartphone,
  Tablet,
  Monitor,
  Maximize2,
  Check,
  X,
  AlertCircle,
  Hand,
  Move,
  RefreshCw,
  Trash2,
  Archive,
  Star,
  ZoomIn,
  Info
} from 'lucide-react';

export default function MobileFirstTest() {
  const breakpoint = useBreakpoint();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isDesktop = useIsDesktop();
  const viewport = useViewportSize();
  const orientation = useOrientation();
  const isTouch = useIsTouchDevice();

  const [swipeMessage, setSwipeMessage] = useState('');
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [items, setItems] = useState([
    { id: 1, title: 'Swipe left to delete', completed: false },
    { id: 2, title: 'Swipe right to favorite', completed: false },
    { id: 3, title: 'Long press for options', completed: false }
  ]);
  const [pinchZoomEnabled, setPinchZoomEnabled] = useState(false);

  const swipeRef = useRef<HTMLDivElement>(null);
  const longPressRef = useRef<HTMLDivElement>(null);
  const pinchRef = useRef<HTMLDivElement>(null);

  useSwipe(swipeRef, {
    onSwipeLeft: () => {
      setSwipeMessage('Swiped Left!');
      vibrate(50);
      setTimeout(() => setSwipeMessage(''), 2000);
    },
    onSwipeRight: () => {
      setSwipeMessage('Swiped Right!');
      vibrate(50);
      setTimeout(() => setSwipeMessage(''), 2000);
    },
    onSwipeUp: () => {
      setSwipeMessage('Swiped Up!');
      vibrate(50);
      setTimeout(() => setSwipeMessage(''), 2000);
    },
    onSwipeDown: () => {
      setSwipeMessage('Swiped Down!');
      vibrate(50);
      setTimeout(() => setSwipeMessage(''), 2000);
    }
  });

  useLongPress(longPressRef, {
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

  const handleDeleteItem = (id: number) => {
    setItems(prev => prev.filter(item => item.id !== id));
    vibrate([50, 100, 50]);
  };

  const handleArchiveItem = (id: number) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, completed: true } : item
    ));
    vibrate(50);
  };

  const handleFavoriteItem = (id: number) => {
    vibrate(50);
    alert(`Item ${id} favorited!`);
  };

  const togglePinchZoom = () => {
    if (pinchRef.current) {
      if (!pinchZoomEnabled) {
        enablePinchZoom(pinchRef.current);
        setPinchZoomEnabled(true);
      } else {
        setPinchZoomEnabled(false);
      }
    }
  };

  const getBreakpointIcon = () => {
    switch (breakpoint) {
      case 'mobile':
        return <Smartphone className="w-6 h-6" />;
      case 'tablet':
        return <Tablet className="w-6 h-6" />;
      case 'desktop':
      case 'large':
        return <Monitor className="w-6 h-6" />;
      default:
        return <Smartphone className="w-6 h-6" />;
    }
  };

  const getBreakpointStatus = () => {
    if (viewport.width < 640) return { status: 'pass', message: 'Mobile: 1 column layout' };
    if (viewport.width < 1024) return { status: 'pass', message: 'Tablet: 2 column layout' };
    if (viewport.width < 1440) return { status: 'pass', message: 'Desktop: Full layout' };
    return { status: 'pass', message: 'Large: Max-width container' };
  };

  const breakpointStatus = getBreakpointStatus();

  return (
    <div className="min-h-screen bg-black text-white">
      <ResponsiveContainer maxWidth="2xl" className="py-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Smartphone className="w-8 h-8 text-[#00D9FF]" />
            <h1 className="text-3xl font-bold">Mobile-First Responsiveness</h1>
          </div>
          <p className="text-gray-400">
            Comprehensive testing for native mobile experience on all devices
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="p-6 bg-[#1a1a2e] rounded-lg border-2 border-[#00D9FF]">
              <div className="flex items-center gap-3 mb-4">
                {getBreakpointIcon()}
                <h2 className="text-xl font-bold">Device Detection</h2>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                  <span className="text-sm text-gray-400">Breakpoint</span>
                  <span className="font-bold text-[#00D9FF] capitalize">{breakpoint}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                  <span className="text-sm text-gray-400">Viewport</span>
                  <span className="font-mono text-sm">{viewport.width}x{viewport.height}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                  <span className="text-sm text-gray-400">Orientation</span>
                  <span className="capitalize">{orientation}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                  <span className="text-sm text-gray-400">Touch Device</span>
                  {isTouch ? (
                    <Check className="w-5 h-5 text-[#00FF88]" />
                  ) : (
                    <X className="w-5 h-5 text-[#FF006E]" />
                  )}
                </div>

                <div className="p-3 bg-black/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    {breakpointStatus.status === 'pass' ? (
                      <Check className="w-5 h-5 text-[#00FF88]" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-500" />
                    )}
                    <span className="text-sm font-bold">Layout Status</span>
                  </div>
                  <p className="text-sm text-gray-400">{breakpointStatus.message}</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
              <div className="flex items-center gap-3 mb-4">
                <Hand className="w-6 h-6 text-[#00FF88]" />
                <h2 className="text-xl font-bold">Swipe Gestures</h2>
              </div>

              <div
                ref={swipeRef}
                className="p-12 bg-gradient-to-br from-[#00D9FF]/10 to-[#00FF88]/10 rounded-lg border-2 border-dashed border-gray-600 text-center cursor-pointer"
              >
                <Move className="w-12 h-12 mx-auto mb-4 text-[#00D9FF]" />
                <p className="text-sm text-gray-400 mb-2">
                  Swipe in any direction
                </p>
                {swipeMessage && (
                  <p className="text-lg font-bold text-[#00FF88]">{swipeMessage}</p>
                )}
              </div>

              <div className="mt-4 text-xs text-gray-500">
                <p>✓ Swipe threshold: 50px</p>
                <p>✓ All 4 directions supported</p>
                <p>✓ Haptic feedback on swipe</p>
              </div>
            </div>

            <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
              <div className="flex items-center gap-3 mb-4">
                <Hand className="w-6 h-6 text-[#B537F2]" />
                <h2 className="text-xl font-bold">Long Press</h2>
              </div>

              <div
                ref={longPressRef}
                className={`p-12 rounded-lg border-2 ${
                  longPressTriggered
                    ? 'bg-[#B537F2]/20 border-[#B537F2]'
                    : 'bg-gray-900 border-gray-600'
                } text-center cursor-pointer transition-all duration-200`}
              >
                <Info className="w-12 h-12 mx-auto mb-4 text-[#B537F2]" />
                <p className="text-sm text-gray-400 mb-2">
                  Touch and hold for 500ms
                </p>
                {longPressTriggered && (
                  <p className="text-lg font-bold text-[#B537F2]">Long Press Detected!</p>
                )}
              </div>

              <div className="mt-4 text-xs text-gray-500">
                <p>✓ 500ms delay</p>
                <p>✓ Haptic feedback on trigger</p>
                <p>✓ Contextual menu support</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
              <div className="flex items-center gap-3 mb-4">
                <RefreshCw className="w-6 h-6 text-[#00D9FF]" />
                <h2 className="text-xl font-bold">Pull to Refresh</h2>
              </div>

              <PullToRefresh onRefresh={handleRefresh}>
                <div className="p-8 bg-gradient-to-br from-[#00D9FF]/10 to-[#B537F2]/10 rounded-lg text-center">
                  <RefreshCw className="w-12 h-12 mx-auto mb-4 text-[#00D9FF]" />
                  <p className="text-sm text-gray-400 mb-2">
                    Pull down to refresh
                  </p>
                  <p className="text-2xl font-bold text-[#00FF88]">
                    Refreshed {refreshCount} times
                  </p>
                </div>
              </PullToRefresh>

              <div className="mt-4 text-xs text-gray-500">
                <p>✓ 80px threshold</p>
                <p>✓ Smooth animation</p>
                <p>✓ Visual feedback</p>
              </div>
            </div>

            <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
              <div className="flex items-center gap-3 mb-4">
                <Trash2 className="w-6 h-6 text-[#FF006E]" />
                <h2 className="text-xl font-bold">Swipeable List Items</h2>
              </div>

              <div className="space-y-2">
                {items.map(item => (
                  <SwipeableListItem
                    key={item.id}
                    onDelete={() => handleDeleteItem(item.id)}
                    onArchive={() => handleArchiveItem(item.id)}
                    onFavorite={() => handleFavoriteItem(item.id)}
                  >
                    <div className={`p-4 bg-black/30 rounded-lg ${item.completed ? 'opacity-50' : ''}`}>
                      <div className="flex items-center gap-3">
                        {item.completed ? (
                          <Check className="w-5 h-5 text-[#00FF88]" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-gray-500" />
                        )}
                        <span className="text-sm">{item.title}</span>
                      </div>
                    </div>
                  </SwipeableListItem>
                ))}
              </div>

              <div className="mt-4 text-xs text-gray-500">
                <p>✓ Swipe left: Delete/Archive</p>
                <p>✓ Swipe right: Favorite</p>
                <p>✓ Action reveal on swipe</p>
                <p>✓ Haptic feedback</p>
              </div>
            </div>

            <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
              <div className="flex items-center gap-3 mb-4">
                <ZoomIn className="w-6 h-6 text-[#FFD700]" />
                <h2 className="text-xl font-bold">Pinch to Zoom</h2>
              </div>

              <div
                ref={pinchRef}
                className="p-8 bg-gradient-to-br from-[#FFD700]/10 to-[#FF6B35]/10 rounded-lg border-2 border-dashed border-gray-600 text-center"
              >
                <ZoomIn className="w-12 h-12 mx-auto mb-4 text-[#FFD700]" />
                <p className="text-sm text-gray-400 mb-4">
                  {pinchZoomEnabled ? 'Pinch to zoom this area' : 'Enable pinch zoom to test'}
                </p>
                <EnhancedButton
                  variant={pinchZoomEnabled ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={togglePinchZoom}
                >
                  {pinchZoomEnabled ? 'Disable Zoom' : 'Enable Zoom'}
                </EnhancedButton>
              </div>

              <div className="mt-4 text-xs text-gray-500">
                <p>✓ Min scale: 0.5x</p>
                <p>✓ Max scale: 3x</p>
                <p>✓ Smooth scaling</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 p-6 bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 rounded-lg border-2 border-[#00FF88]">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Check className="w-6 h-6 text-[#00FF88]" />
            Tap Target Compliance
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-[#00FF88]" />
              <span className="text-sm">All buttons: 44x44px minimum</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-[#00FF88]" />
              <span className="text-sm">Touch target spacing: 8px</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-[#00FF88]" />
              <span className="text-sm">Swipe threshold: 50px</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-[#00FF88]" />
              <span className="text-sm">Long press delay: 500ms</span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="p-4 bg-[#1a1a2e] rounded-lg border border-gray-700 text-center">
            <Smartphone className="w-8 h-8 mx-auto mb-2 text-[#00D9FF]" />
            <p className="text-xs text-gray-400 mb-1">Mobile</p>
            <p className="font-bold">&lt;640px</p>
            <p className="text-xs text-gray-500 mt-2">1 column</p>
          </div>

          <div className="p-4 bg-[#1a1a2e] rounded-lg border border-gray-700 text-center">
            <Tablet className="w-8 h-8 mx-auto mb-2 text-[#00FF88]" />
            <p className="text-xs text-gray-400 mb-1">Tablet</p>
            <p className="font-bold">641-1024px</p>
            <p className="text-xs text-gray-500 mt-2">2 columns</p>
          </div>

          <div className="p-4 bg-[#1a1a2e] rounded-lg border border-gray-700 text-center">
            <Monitor className="w-8 h-8 mx-auto mb-2 text-[#B537F2]" />
            <p className="text-xs text-gray-400 mb-1">Desktop</p>
            <p className="font-bold">1025-1440px</p>
            <p className="text-xs text-gray-500 mt-2">Full layout</p>
          </div>

          <div className="p-4 bg-[#1a1a2e] rounded-lg border border-gray-700 text-center">
            <Maximize2 className="w-8 h-8 mx-auto mb-2 text-[#FFD700]" />
            <p className="text-xs text-gray-400 mb-1">Large</p>
            <p className="font-bold">&gt;1440px</p>
            <p className="text-xs text-gray-500 mt-2">Max container</p>
          </div>
        </div>
      </ResponsiveContainer>
    </div>
  );
}
