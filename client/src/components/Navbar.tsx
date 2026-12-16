export default function Navbar() {
  return (
    <header className="navbar">
      <a className="brand" href="#home" aria-label="OptiLLM home">
        <span className="brand-mark">O</span>
        <span>OptiLLM</span>
      </a>

      <nav className="nav-links" aria-label="Main navigation">
        <a href="#home">Home</a>
        <a href="#how-it-works">How it works</a>
        <a href="#features">Features</a>
      </nav>

      <a className="nav-cta" href="#get-started">Get started</a>
    </header>
  )
}
