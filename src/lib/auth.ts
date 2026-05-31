import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const allowedDomains = (process.env.ALLOWED_EMAIL_DOMAINS ?? "xtec.cat")
  .split(",")
  .map((domain) => domain.trim().toLowerCase())
  .filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const email = user.email?.toLowerCase();
      const domain = email?.split("@").at(1);
      return Boolean(domain && allowedDomains.includes(domain));
    },
    async session({ session }) {
      return session;
    },
  },
  pages: {
    signIn: "/perfil",
    error: "/perfil",
  },
});
