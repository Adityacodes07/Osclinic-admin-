const Footer = () => {
  return (
    <footer
      className="
        min-h-[50px]
        bg-[#F7F9FA]
        border-t
        border-[#E3E9EC]
        px-4 sm:px-5
        py-3
        flex
        items-center
        gap-2
        shrink-0
      "
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#12A594]" />
      <p className="text-[#64748B] text-xs sm:text-sm">
        Copyright © 2026. All rights reserved
      </p>
    </footer>
  );
};

export default Footer;