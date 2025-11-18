export default function SocialProof() {
  const stats = [
    { value: '$1.2M+', label: 'Revenue Recovered' },
    { value: '87%', label: 'Permit Approval Rate' },
    { value: '127', label: 'Active Users' }
  ];

  return (
    <section className="bg-gray-50 py-16 px-4">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-black mb-12">
          Trusted by 127+ Vegas Food Trucks
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="text-4xl sm:text-5xl font-bold text-[#FF6B35] mb-3">
                {stat.value}
              </div>
              <div className="text-lg text-gray-700 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
