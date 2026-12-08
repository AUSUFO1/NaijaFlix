import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import SearchPanel from "./SearchPanel";

export default function Header() {
  return (
    <header className="topbar">
      <Logo />
      <SearchPanel />
      <ThemeToggle />
    </header>
  );
}
