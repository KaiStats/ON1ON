interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQItemProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
      <h3 className="text-xl font-bold text-black mb-3">{question}</h3>
      <p className="text-gray-700 leading-relaxed">{answer}</p>
    </div>
  );
}

export default function FAQ() {
  const faqs = [
    {
      question: 'How does it work?',
      answer: 'Upload photos or answer questions. Our AI analyzes everything in 60 seconds and shows you exactly what\'s costing you money.'
    },
    {
      question: 'What if it doesn\'t find revenue leaks?',
      answer: 'You get 100% money back. Zero risk.'
    },
    {
      question: 'Is this Vegas-specific?',
      answer: 'Yes. We only know Clark County food truck regulations. That\'s why we\'re accurate.'
    },
    {
      question: 'Do I need to know tech stuff?',
      answer: 'Nope. If you can text a photo, you can use ON1ON.'
    }
  ];

  return (
    <section className="bg-gray-50 py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-black mb-12 text-center">
          Common Questions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faqs.map((faq, index) => (
            <FAQItem key={index} {...faq} />
          ))}
        </div>
      </div>
    </section>
  );
}
