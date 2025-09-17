import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-hungryhub-dark text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">🍽️ HungryHub</h3>
            <p className="text-gray-300 text-sm">
              Singapore's top food influencer competition platform. 
              Compete for amazing prizes and showcase your culinary content.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-gray-300 hover:text-orange-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="text-gray-300 hover:text-orange-400 transition-colors">
                  Leaderboard
                </Link>
              </li>
              <li>
                <Link href="/submit" className="text-gray-300 hover:text-orange-400 transition-colors">
                  Submit Post
                </Link>
              </li>
              <li>
                <a 
                  href="https://www.instagram.com/marketing_hungryhub/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-orange-400 transition-colors"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/terms" className="text-gray-300 hover:text-orange-400 transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <span className="text-gray-300">Privacy Policy</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-6 text-center">
          <p className="text-gray-400 text-sm">
            © 2025 HungryHub Pte. Ltd., Singapore. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}