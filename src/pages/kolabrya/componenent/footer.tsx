export const Footer = () => {
  return (
    // Removed mt-auto here, as the parent flex container will handle positioning
    <footer className="w-full bg-[#6B93B0] py-4 text-gray-100 shadow-inner flex-shrink-0"> {/* Added flex-shrink-0 */}
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-center text-sm font-medium space-x-16">
        <a
          href="https://www.kolabrya.com/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white underline transition-colors duration-150 whitespace-nowrap"
        >
          Privacy Policy
        </a>
        <span className="text-gray-200 whitespace-nowrap">
          © 2025 All Rights Reserved.
        </span>
        <a
          href="https://www.kolabrya.com/terms-conditions"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white underline transition-colors duration-150 whitespace-nowrap"
        >
          Terms of Service
        </a>
      </div>
    </footer>
  );
};