// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Rain turns to sleet, then snow, and it gets colder
  const drops = [...document.querySelectorAll(".fall i")], wx = document.querySelector(".wx"), boot = document.querySelector(".boot");
  function scene(p) {
    const snow = part(p, 0.4, 0.58), wind = part(p, 0.24, 0.36) - part(p, 0.6, 0.76) * 0.75, ice = part(p, 0.74, 0.9), t = Math.round(6 - part(p, 0.05, 0.95) * 26);
    $("temp").textContent = `${t > 0 ? "+" : t < 0 ? "−" : ""}${Math.abs(t)}°`; wx.style.setProperty("--snow", snow); wx.style.setProperty("--ice", ice);
    drops.forEach((d, i) => {
      const y = (i * 0.137 + p * (7 - snow * 4) * (1 + i % 3 * 0.25)) % 1, x = (i * 0.311 + y * wind * 0.5 + (snow ? Math.sin(p * 20 + i) * 0.02 : 0)) % 1, r = 1 - snow;
      d.style.cssText = `left:${x * 100}%;top:${y * 112 - 8}%;width:${3 + snow * (5 + i % 4 * 3)}px;height:${r * 26 + snow * (8 + i % 4 * 3)}px;rotate:${-wind * 34 * r}deg;opacity:${1 - ice * 0.4}`;
    });
    boot.style.transform = `translateX(${Math.sin(p * 60) * wind * 1.2}%) rotate(${-4 + wind * 5}deg)`;
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
