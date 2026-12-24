interface Props {
  text: string;
}

/** Disclaimer banner. Text comes from module_settings, never hardcoded. */
export function InfoBanner({ text }: Props) {
  return (
    <div className="banner">
      <span className="i">i</span>
      <span className="txt">{text}</span>
    </div>
  );
}
