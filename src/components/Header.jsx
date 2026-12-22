import { CloudSun, Sparkles } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="brand">
        <CloudSun size={32} />
        <span>WeatherAI</span>
      </div>

      <div className="header-badge">
        <Sparkles size={15} />
        AI Powered
      </div>
    </header>
  );
}

export default Header;
