import { useState, useEffect } from 'react';
import { AlertCircle, Clock } from 'lucide-react';

export default function SpotCountdown() {
  const [spots, setSpots] = useState(16);
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59
  });

  useEffect(() => {
    const spotInterval = setInterval(() => {
      setSpots(prev => {
        const newSpots = prev - 1;
        return newSpots < 8 ? 16 : newSpots;
      });
    }, 180000);

    return () => clearInterval(spotInterval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { hours, minutes, seconds } = prev;

        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          minutes--;
          seconds = 59;
        } else if (hours > 0) {
          hours--;
          minutes = 59;
          seconds = 59;
        } else {
          hours = 23;
          minutes = 59;
          seconds = 59;
        }

        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-gradient-to-r from-[#FF006E] to-[#FF6B35] rounded-xl p-6 text-center shadow-lg">
      <div className="flex items-center justify-center gap-2 mb-3">
        <AlertCircle className="text-white w-6 h-6 animate-pulse" />
        <h3 className="text-white font-black text-xl">Limited Availability</h3>
      </div>

      <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 mb-4">
        <div className="text-5xl font-black text-white mb-2">
          {spots}
        </div>
        <div className="text-white text-sm font-semibold uppercase tracking-wide">
          Demo Spots Left This Week
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-white/90 text-sm">
        <Clock className="w-4 h-4" />
        <span className="font-mono font-bold">
          {String(timeLeft.hours).padStart(2, '0')}:
          {String(timeLeft.minutes).padStart(2, '0')}:
          {String(timeLeft.seconds).padStart(2, '0')}
        </span>
        <span className="text-xs">until price increase</span>
      </div>

      <p className="text-white/80 text-xs mt-3">
        We limit demos to maintain quality. Book now or wait until next week.
      </p>
    </div>
  );
}
