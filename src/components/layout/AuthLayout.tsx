import React from 'react';
import logoLight from "@/assets/logo-light.png";
import logoDark from "@/assets/logo-dark.png";
import { useTheme } from "@/components/theme-provider";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title }) => {
  const { theme } = useTheme();
  const logoWithText = theme === "dark" ? logoDark : logoLight;
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 sm:p-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-4">
          <img src={logoWithText} alt="Gracely Logo" className="h-48 mx-auto object-contain" />
          <h1 className="text-4xl font-serif text-graphite tracking-tight sr-only">{title}</h1>
        </div>

        <div className="bg-card p-8 rounded-xl shadow-sm border space-y-6">
          {children}
        </div>

        <div className="text-center">
          <p className="text-xs text-muted-foreground font-sans">
            &copy; {new Date().getFullYear()} Gracely. Beauty sustained by grace. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
