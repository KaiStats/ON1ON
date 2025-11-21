export default function SocialProof() {
  const stats = [
    { value: '$1.2M+', label: 'Revenue Recovered', color: 'from-[#00FF88] to-[#00D9FF]' },
    { value: '87%', label: 'Permit Approval Rate', color: 'from-[#00D9FF] to-[#FF006E]' },
    { value: '127', label: 'Active Users', color: 'from-[#FF006E] to-[#00FF88]' }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] py-20 px-4">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-12">
          Trusted by <span className="text-[#00FF88]">127+ Vegas Food Trucks</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#00D9FF]/30 shadow-[0_0_30px_rgba(0,217,255,0.2)] hover:shadow-[0_0_40px_rgba(0,217,255,0.4)] transition-all duration-300 transform hover:scale-105">
              <div className={`text-5xl sm:text-6xl font-black bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-3`}>
                {stat.value}
              </div>
              <div className="text-lg text-gray-300 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
