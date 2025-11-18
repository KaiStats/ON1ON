export default function Footer() {
  return (
    <footer className="bg-black text-white py-12 px-4">
      <div className="max-w-5xl mx-auto text-center">
        <p className="text-lg mb-4">
          © 2024 ON1ON. Made in Las Vegas for Las Vegas food trucks.
        </p>
        <div className="flex justify-center space-x-6 text-gray-400">
          <a href="#" className="hover:text-[#FF6B35] transition-colors">
            Privacy Policy
          </a>
          <span>|</span>
          <a href="#" className="hover:text-[#FF6B35] transition-colors">
            Terms
          </a>
          <span>|</span>
          <a href="#" className="hover:text-[#FF6B35] transition-colors">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
