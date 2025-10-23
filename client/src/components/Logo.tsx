import { Leaf } from "lucide-react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export function Logo({ size = "md", showText = true, className = "" }: LogoProps) {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  return (
    <div 
      className={`flex items-center gap-2 hover-elevate active-elevate-2 rounded-md px-2 py-1 -ml-2 cursor-pointer ${className}`} 
      onClick={() => window.location.href = "/"}
      data-testid="link-logo"
    >
      <div className="relative">
        <Leaf className={`${sizeClasses[size]} text-primary`} />
      </div>
      {showText && (
        <span className={`font-display font-bold text-foreground ${textSizeClasses[size]}`}>
          EcoRecycle
        </span>
      )}
    </div>
  );
}
