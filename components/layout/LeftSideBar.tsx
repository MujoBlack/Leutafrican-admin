"use client"

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import UserMenu from "@/components/layout/UserMenu";
import { navLinks } from "@/lib/constants";

const LeftSideBar = () => {
  const pathname = usePathname();

  return (
    <div className="h-screen left-0 top-0 sticky p-10 flex flex-col gap-16 bg-blue-2 shadow-xl max-lg:hidden">
      <div className="flex items-center gap-3 text-heading4-bold">
        <Image src="/logo.svg" alt="" width={33} height={40} unoptimized />
        LeutAfrican
      </div>

      <div className="flex flex-col gap-12">
        {navLinks.map((link) => (
          <Link
            href={link.url}
            key={link.label}
            className={`flex gap-4 text-body-medium ${
              pathname === link.url ? "text-blue-1" : "text-grey-1"
            }`}
          >
            {link.icon} <p>{link.label}</p>
          </Link>
        ))}
      </div>

      <div className="flex gap-4 text-body-medium items-center">
        <UserMenu />
        <p>Edit Profile</p>
      </div>
    </div>
  );
};

export default LeftSideBar;
