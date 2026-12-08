import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { SearchIcon } from "./Icons";

export default function Header() {
  return (
    <header className="topbar">
      <Logo />
      <form action="/browse" className="search" role="search">
        <SearchIcon />
        <input name="q" type="search" placeholder="Search a movie or actor" aria-label="Search a movie or actor" />
      </form>
      <ThemeToggle />
    </header>
  );
}
