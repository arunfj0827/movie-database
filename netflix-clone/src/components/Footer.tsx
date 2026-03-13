import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className="bg-netflix-black text-gray-400 px-4 md:px-12 lg:px-16 py-12 mt-20 border-t border-gray-800">
            <div className="max-w-6xl mx-auto">
                {/* Social Icons */}
                <div className="flex space-x-6 mb-8">
                    <a href="#" className="hover:text-white transition-colors" aria-label="Facebook">
                        <FaFacebookF className="h-6 w-6" />
                    </a>
                    <a href="#" className="hover:text-white transition-colors" aria-label="Instagram">
                        <FaInstagram className="h-6 w-6" />
                    </a>
                    <a href="#" className="hover:text-white transition-colors" aria-label="Twitter">
                        <FaTwitter className="h-6 w-6" />
                    </a>
                    <a href="#" className="hover:text-white transition-colors" aria-label="YouTube">
                        <FaYoutube className="h-6 w-6" />
                    </a>
                </div>

                {/* Links Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="space-y-3">
                        <a href="#" className="block text-sm hover:underline">Audio Description</a>
                        <a href="#" className="block text-sm hover:underline">Investor Relations</a>
                        <a href="#" className="block text-sm hover:underline">Legal Notices</a>
                    </div>
                    <div className="space-y-3">
                        <a href="#" className="block text-sm hover:underline">Help Center</a>
                        <a href="#" className="block text-sm hover:underline">Jobs</a>
                        <a href="#" className="block text-sm hover:underline">Cookie Preferences</a>
                    </div>
                    <div className="space-y-3">
                        <a href="#" className="block text-sm hover:underline">Gift Cards</a>
                        <a href="#" className="block text-sm hover:underline">Terms of Use</a>
                        <a href="#" className="block text-sm hover:underline">Corporate Information</a>
                    </div>
                    <div className="space-y-3">
                        <a href="#" className="block text-sm hover:underline">Media Center</a>
                        <a href="#" className="block text-sm hover:underline">Privacy</a>
                        <a href="#" className="block text-sm hover:underline">Contact Us</a>
                    </div>
                </div>

                {/* Service Code Button */}
                <button className="border border-gray-600 px-4 py-2 text-sm hover:border-white transition-colors mb-6">
                    Service Code
                </button>

                {/* Copyright */}
                <p className="text-xs">© 2024 <span className="text-gray-200">MOVIEBASE</span> Clone. Built with React, TypeScript & Tailwind CSS.</p>
            </div>
        </footer>
    );
};

export default Footer;
