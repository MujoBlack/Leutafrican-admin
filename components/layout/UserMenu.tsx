"use client";

import { UserButton } from "@clerk/nextjs";
import { CircleUserRound } from "lucide-react";

import { isDemo } from "@/lib/demo-mode";

const UserMenu = () => (isDemo ? <CircleUserRound /> : <UserButton />);

export default UserMenu;
