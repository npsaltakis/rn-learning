type BadgeProps = {
  label: string;
  color: string;
};

const Badge = ({ label, color }: BadgeProps) => {
  return (
    <span
      style={{
        backgroundColor: color,
        color: "white",
        padding: "2px 10px",
        borderRadius: 999,
        fontSize: 12,
      }}
    >
      {label}
    </span>
  );
};

export default Badge;