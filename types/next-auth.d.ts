import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role: "MASTER" | "USER";
    };
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    role: "MASTER" | "USER";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "MASTER" | "USER";
  }
}
