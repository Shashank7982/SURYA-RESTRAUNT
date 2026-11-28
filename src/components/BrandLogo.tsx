import suryaLogo from "@/assets/surya-logo-transparent.png";

type BrandLogoProps = {
  variant?: "header" | "footer";
};

const sizes = {
  header: {
    frame: "h-12 w-36",
    image: "size-full object-contain",
  },
  footer: {
    frame: "h-28 w-56",
    image: "size-full object-contain",
  },
} as const;

export function BrandLogo({ variant = "header" }: BrandLogoProps) {
  const size = sizes[variant];

  return (
    <span className={`block shrink-0 ${size.frame}`}>
      <img
        src={suryaLogo}
        alt="Surya Indisches Restaurant"
        width={1747}
        height={900}
        className={size.image}
      />
    </span>
  );
}
