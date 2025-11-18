import { AlertTriangle } from 'lucide-react';

export default function Hero() {
  return (
    <section className="bg-white pt-12 pb-16 px-4 sm:pt-16 sm:pb-20">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-5xl sm:text-7xl font-bold mb-4 tracking-tight">
          <span className="text-[#FF6B35]">ON1ON</span>
          <span className="text-gray-900">.live</span>
        </h1>
        <p className="text-2xl sm:text-3xl font-semibold text-black mb-3">
          The S.I. That Saves Food Trucks $10,000+ Per Year
        </p>
        <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Smart compliance + Revenue optimization for Vegas food trucks
        </p>

        <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-6 sm:p-8 max-w-3xl mx-auto mt-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <AlertTriangle className="text-amber-600" size={28} />
            <h2 className="text-xl sm:text-2xl font-bold text-amber-900">
              REALITY CHECK
            </h2>
          </div>
          <p className="text-base sm:text-lg text-gray-800 mb-4">
            The average Vegas food truck loses $18,000/year to:
          </p>
          <ul className="text-left max-w-xl mx-auto space-y-2 text-gray-800">
            <li className="flex items-start gap-2">
              <span className="text-amber-600 font-bold">•</span>
              <span className="text-base sm:text-lg">Missed high-revenue events ($8K)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-600 font-bold">•</span>
              <span className="text-base sm:text-lg">Preventable violations & fines ($4K)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-600 font-bold">•</span>
              <span className="text-base sm:text-lg">Operating in low-traffic zones ($6K)</span>
            </li>
          </ul>
          <p className="text-lg sm:text-xl font-bold text-amber-900 mt-6">
            How much are YOU leaving on the table?
          </p>
        </div>
      </div>
    </section>
  );
}
