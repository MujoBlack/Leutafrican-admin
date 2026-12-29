import { ClerkProvider } from "@clerk/nextjs";

import { isDemo } from "@/lib/demo-mode";

const AuthProvider = ({ children }: { children: React.ReactNode }) =>
  isDemo ? children : <ClerkProvider>{children}</ClerkProvider>;

export default AuthProvider;
