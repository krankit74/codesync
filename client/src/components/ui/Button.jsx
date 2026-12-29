function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const variants = {
    primary:
      "bg-primary text-background hover:brightness-90",

    secondary:
      "bg-surface text-foreground border border-border hover:bg-zinc-800",
  };

  return (
    <button
      {...props}
      className={`px-4 py-2 rounded-lg text-sm font-medium
        transition-colors disabled:opacity-50
        disabled:cursor-not-allowed
        ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;