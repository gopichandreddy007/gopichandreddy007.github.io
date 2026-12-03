// Shared header, footer, theme toggle and scroll reveal for every page.
(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  else if (window.matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";

  const page = document.body.dataset.page;
  const links = [
    ["index.html", "Home", "home"],
    ["about.html", "About", "about"],
    ["projects.html", "Projects", "projects"],
    ["contact.html", "Contact", "contact"],
  ];

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <nav class="nav container" aria-label="Main">
      <a class="brand" href="index.html"><span>&lt;</span>GopiChand <span>/&gt;</span></a>
      <div style="display:flex;gap:.5rem;align-items:center">
        <ul class="nav-links" id="nav-links">
          ${links
            .map(([href, label, id]) =>
              `<li><a href="${href}"${id === page ? ' aria-current="page"' : ""}>${label}</a></li>`)
            .join("")}
        </ul>
        <button class="icon-btn" id="theme-btn" type="button" aria-label="Toggle dark and light theme"></button>
        <button class="icon-btn menu-btn" id="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">☰</button>
      </div>
    </nav>`;
  document.body.prepend(header);

  const skip = document.createElement("a");
  skip.href = "#main";
  skip.className = "skip-link";
  skip.textContent = "Skip to content";
  document.body.prepend(skip);

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container footer-inner">
      <span>© ${new Date().getFullYear()} Gopi Chand Reddy Marella · Built with HTML, CSS & JavaScript</span>
      <div class="footer-links">
        <a href="https://github.com/gopichandreddy007" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.linkedin.com/in/gopi-chand-reddy-marella-2193591aa" target="_blank" rel="noopener">LinkedIn</a>
        <a href="mailto:gcreddy.marella@gmail.com">Email</a>
      </div>
    </div>`;
  document.body.append(footer);

  const themeBtn = document.getElementById("theme-btn");
  const paintThemeIcon = () => (themeBtn.textContent = root.dataset.theme === "light" ? "☾" : "☀");
  paintThemeIcon();
  themeBtn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", root.dataset.theme);
    paintThemeIcon();
  });

  const menuBtn = document.getElementById("menu-btn");
  const navLinks = document.getElementById("nav-links");
  menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  window.observeReveal = function (scope = document) {
    const els = scope.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("in"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
  };
  observeReveal();
})();
