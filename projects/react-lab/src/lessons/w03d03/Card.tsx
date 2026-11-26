import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
};

const Card = ({ children }: CardProps) => {
  return (
    <div
      style={{
        padding: 16,
        margin: 12,
        border: "1px solid #ccc",
        borderRadius: 8,
      }}
    >
      {children}
    </div>
  );
};

export default Card;