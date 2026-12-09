import { useEffect, useRef, type CSSProperties } from "react";
import { CloudUpload, FileDown, Plus, RotateCw, Undo2 } from "lucide-react";
import { useLocale } from "../../core/i18n";
import { Logo } from "../../ui/Logo";
import { DOC_COLORS, pageSvg } from "./art";

/**
 * Demo alur dekoratif di hero landing (Fase 2). Bukan area kerja nyata: loop
 * animasi memperlihatkan "2 PDF ditarik masuk → halaman dibaca → memilih →
 * memutar → menyusun ulang → ekspor". Markup-nya statis; area `.d-grid`
 * diisi imperatif agar paritas 1:1 dengan paket redesign (`src/landing.js`),
 * termasuk perilaku `?t=`, `?freeze=1`, dan `prefers-reduced-motion`/`?rm=1`.
 */
export function HeroDemo() {
  const { t } = useLocale();
  const demoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const demo = demoRef.current;
    if (!demo) return;

    const q = new URLSearchParams(window.location.search);
    const RM =
      document.documentElement.classList.contains("rm") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      q.get("rm") === "1";
    const freeze = q.get("freeze");

    type DocKey = "a" | "b";
    const PAGES: ReadonlyArray<readonly [DocKey, number]> = [
      ["a", 0],
      ["a", 1],
      ["a", 2],
      ["a", 3],
      ["b", 0],
      ["b", 1],
    ];
    const DOCS: Record<DocKey, { name: string; c: string; v: number[] }> = {
      a: { name: t("demo.file1"), c: DOC_COLORS[0], v: [0, 1, 2, 3] },
      b: { name: t("demo.file2"), c: DOC_COLORS[1], v: [0, 3] },
    };

    const query = <T extends Element>(sel: string) => demo.querySelector<T>(sel)!;
    const grid = query<HTMLUListElement>("[data-grid]");
    const cur = query<SVGSVGElement>("[data-cur]");
    const drop = query<HTMLDivElement>("[data-drop]");
    const dropT = query<HTMLParagraphElement>("[data-drop-t]");
    const reading = query<HTMLDivElement>("[data-reading]");
    const stats = query<HTMLSpanElement>("[data-stats]");
    const count = query<HTMLSpanElement>("[data-count]");
    const scrim = query<HTMLDivElement>("[data-dscrim]");
    const dlg = query<HTMLDivElement>("[data-dialog]");
    const f1 = query<HTMLDivElement>("[data-fly1]");
    const f2 = query<HTMLDivElement>("[data-fly2]");

    let cards: HTMLLIElement[] = [];
    let timers: number[] = [];
    let rz = 0;

    const build = () => {
      grid.innerHTML = "";
      cards = PAGES.map(([d, i], k) => {
        const doc = DOCS[d];
        const li = document.createElement("li");
        li.className = "dc";
        li.innerHTML =
          `<div class="th"><div class="pg">${pageSvg(doc.c, i, doc.v[i])}</div>` +
          `<span class="num mono">${String(k + 1).padStart(2, "0")}</span>` +
          '<span class="rot mono">90°</span><span class="ok">✓</span></div>' +
          `<span class="chip"><i style="--az-c:${doc.c}"></i><span>${t("demo.chip", {
            file: doc.name,
            n: i + 1,
          })}</span></span>`;
        grid.appendChild(li);
        return li;
      });
    };

    const pos = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== demo) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return { x, y };
    };
    const center = (el: HTMLElement) => {
      const p = pos(el);
      return { x: p.x + el.offsetWidth / 2, y: p.y + el.offsetHeight / 2 };
    };
    const moveCur = (x: number, y: number) => {
      cur.style.transform = `translate(${x}px,${y}px)`;
    };
    const curTo = (el: HTMLElement, dx = 0, dy = 0) => {
      const c = center(el);
      moveCur(c.x + dx, c.y + dy);
    };
    const click = (el: HTMLElement) => {
      cur.classList.remove("click");
      void cur.getBoundingClientRect();
      cur.classList.add("click");
      const c = center(el);
      const r = document.createElement("span");
      r.className = "ripple";
      r.style.left = `${c.x}px`;
      r.style.top = `${c.y}px`;
      demo.appendChild(r);
      window.setTimeout(() => r.remove(), 600);
      if (el.classList.contains("d-tb") || el.classList.contains("btn")) {
        el.classList.add("press");
        window.setTimeout(() => el.classList.remove("press"), 260);
      }
    };
    const renumber = () => {
      [...grid.children].forEach((li, k) => {
        const num = li.querySelector(".num");
        if (num) num.textContent = String(k + 1).padStart(2, "0");
      });
    };
    const setStats = (text: string) => {
      stats.textContent = text;
      stats.classList.remove("bump");
      void stats.offsetWidth;
      stats.classList.add("bump");
    };
    const setCount = (n: number) => {
      count.textContent = n ? t("demo.selected", { n }) : t("demo.none");
      count.classList.toggle("on", n > 0);
    };
    const reset = () => {
      build();
      drop.classList.remove("over", "gone");
      dropT.textContent = t("demo.drop");
      reading.classList.remove("on");
      stats.textContent = t("demo.stats0");
      setCount(0);
      scrim.classList.remove("on");
      dlg.classList.remove("proc", "done");
      f1.classList.remove("on");
      f2.classList.remove("on");
      f1.style.transform = "";
      f2.style.transform = "";
      demo.style.opacity = "";
      moveCur(demo.offsetWidth - 70, demo.offsetHeight - 60);
    };

    const W = () => demo.offsetWidth;
    const H = () => demo.offsetHeight;

    const steps: Array<[number, () => void]> = [
      [
        300,
        () => {
          f1.style.transform = `translate(${W() - 230}px,${H() - 120}px) rotate(-6deg)`;
          f2.style.transform = `translate(${W() - 210}px,${H() - 80}px) rotate(4deg)`;
          f1.classList.add("on");
          f2.classList.add("on");
          moveCur(W() - 60, H() - 70);
        },
      ],
      [
        700,
        () => {
          const c = center(drop);
          f1.style.transform = `translate(${c.x - 90}px,${c.y - 50}px) rotate(-3deg)`;
          f2.style.transform = `translate(${c.x - 70}px,${c.y - 12}px) rotate(3deg)`;
          moveCur(c.x + 60, c.y + 10);
        },
      ],
      [
        1150,
        () => {
          drop.classList.add("over");
          dropT.textContent = t("demo.dropOver");
        },
      ],
      [
        2000,
        () => {
          const c = center(drop);
          f1.style.transform = `translate(${c.x - 70}px,${c.y - 20}px) scale(.4)`;
          f2.style.transform = `translate(${c.x - 60}px,${c.y - 20}px) scale(.4)`;
          f1.classList.remove("on");
          f2.classList.remove("on");
          drop.classList.remove("over");
          drop.classList.add("gone");
          reading.classList.add("on");
        },
      ],
      [
        3000,
        () => {
          reading.classList.remove("on");
          cards.forEach((c, k) => window.setTimeout(() => c.classList.add("in"), k * 85));
          setStats(t("demo.stats2"));
        },
      ],
      [4100, () => curTo(cards[1], 10, 8)],
      [
        4700,
        () => {
          click(cards[1]);
          cards[1].classList.add("sel");
          setCount(1);
        },
      ],
      [5200, () => curTo(cards[4], 10, 8)],
      [
        5800,
        () => {
          click(cards[4]);
          cards[4].classList.add("sel");
          setCount(2);
        },
      ],
      [6300, () => curTo(query<HTMLSpanElement>("[data-rot]"), 4, 6)],
      [
        6900,
        () => {
          click(query<HTMLSpanElement>("[data-rot]"));
          cards[1].classList.add("r90");
          cards[4].classList.add("r90");
        },
      ],
      [7900, () => curTo(cards[5], 6, 6)],
      [8400, () => cards[5].classList.add("lift")],
      [8500, () => curTo(cards[0], 6, 6)],
      [
        9200,
        () => {
          const els = [...grid.children] as HTMLElement[];
          const first = new Map(els.map((e) => [e, pos(e)]));
          grid.insertBefore(cards[5], grid.firstChild);
          els.forEach((e) => {
            const a = first.get(e)!;
            const b = pos(e);
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (!dx && !dy) return;
            e.style.transition = "none";
            e.style.transform =
              `translate(${dx}px,${dy}px)` + (e === cards[5] ? " scale(1.06) rotate(-2deg)" : "");
            void e.offsetWidth;
            e.style.transition = "";
            e.style.transform = "";
          });
          cards[5].classList.remove("lift");
          renumber();
        },
      ],
      [9900, () => curTo(query<HTMLSpanElement>("[data-export]"), 6, 6)],
      [
        10500,
        () => {
          click(query<HTMLSpanElement>("[data-export]"));
          scrim.classList.add("on");
        },
      ],
      [11300, () => curTo(query<HTMLSpanElement>("[data-dgo]"), 4, 6)],
      [
        11900,
        () => {
          click(query<HTMLSpanElement>("[data-dgo]"));
          dlg.classList.add("proc");
        },
      ],
      [
        13500,
        () => {
          dlg.classList.remove("proc");
          dlg.classList.add("done");
          moveCur(W() - 70, H() - 60);
        },
      ],
      [
        15500,
        () => {
          demo.style.transition = "opacity .4s";
          demo.style.opacity = "0";
        },
      ],
    ];

    const LOOP = 16000;

    const run = (offset: number) => {
      timers.forEach(clearTimeout);
      timers = [];
      demo.classList.add("noanim");
      reset();
      steps.forEach(([at, fn]) => {
        if (at <= offset) {
          fn();
          if (at === 3000) cards.forEach((c) => c.classList.add("in"));
        }
      });
      void demo.offsetWidth;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          demo.classList.remove("noanim");
          demo.style.opacity = "";
        }),
      );
      if (RM || freeze) return;
      steps.forEach(([at, fn]) => {
        if (at > offset) timers.push(window.setTimeout(fn, at - offset));
      });
      timers.push(window.setTimeout(() => run(0), LOOP - offset));
    };

    const t0 = Number(q.get("t") || 0);
    const start = () => run(RM ? 9300 : t0);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => window.setTimeout(start, t0 ? 0 : 500));
    } else {
      window.setTimeout(start, 500);
    }

    const onResize = () => {
      clearTimeout(rz);
      rz = window.setTimeout(() => run(0), 300);
    };
    window.addEventListener("resize", onResize);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(rz);
      window.removeEventListener("resize", onResize);
    };
  }, [t]);

  return (
    <div
      className="hero-demo rv"
      style={{ "--d": ".2s" } as CSSProperties}
      role="img"
      aria-label={t("demo.aria")}
    >
      <div className="demo" ref={demoRef} aria-hidden="true">
        <div className="d-top">
          <span className="d-logo">
            <Logo withWordmark={false} />
            <b>AzPDF</b>
          </span>
          <span className="mono d-stats" data-stats>
            {t("demo.stats0")}
          </span>
          <span className="d-sp" />
          <span className="badge ok d-badge">
            <span className="dot" aria-hidden="true" />
            {t("offline.ready")}
          </span>
          <span className="d-undo">
            <Undo2 className="ic" />
            {t("demo.undo")}
          </span>
          <span className="btn primary xs d-export" data-export>
            {t("demo.export")}
          </span>
        </div>
        <div className="d-tabs">
          <span className="on">{t("demo.tabs.pdf")}</span>
          <span>{t("demo.tabs.image")}</span>
        </div>
        <div className="d-tool">
          <span className="d-tb">
            <Plus className="ic" />
            {t("demo.add")}
          </span>
          <span className="d-tb g">{t("demo.selectAll")}</span>
          <span className="d-tb g">{t("demo.extract")}</span>
          <i />
          <span className="d-tb" data-rot>
            <RotateCw className="ic" />
            {t("demo.rotate")}
          </span>
          <span className="mono d-count" data-count>
            {t("demo.none")}
          </span>
        </div>
        <div className="d-stage">
          <div className="d-drop" data-drop>
            <div className="d-drop-ic">
              <CloudUpload className="ic" />
            </div>
            <p className="d-drop-t" data-drop-t>
              {t("demo.drop")}
            </p>
          </div>
          <div className="d-reading" data-reading>
            <span>{t("demo.reading")}</span>
            <div className="prog" />
          </div>
          <ul className="d-grid" data-grid />
        </div>
        <div className="fly f1" data-fly1>
          <span className="fpdf">PDF</span>
          {t("demo.file1")}
        </div>
        <div className="fly f2" data-fly2>
          <span className="fpdf b">PDF</span>
          {t("demo.file2")}
        </div>
        <div className="d-scrim" data-dscrim>
          <div className="d-dialog" data-dialog>
            <div className="d-dh">
              <b>{t("demo.dialog.title")}</b>
              <span>{t("demo.dialog.close")}</span>
            </div>
            <div className="d-form" data-dform>
              <label>{t("demo.dialog.name")}</label>
              <div className="d-input mono">{t("demo.dialog.filename")}</div>
              <p className="mono d-n">{t("demo.dialog.count", { n: 6 })}</p>
              <div className="d-btns">
                <span className="d-tb g">{t("demo.dialog.cancel")}</span>
                <span className="btn primary xs" data-dgo>
                  {t("demo.dialog.export")}
                </span>
              </div>
            </div>
            <div className="d-proc" data-dproc>
              <div className="d-stack">
                <i />
                <i />
                <i />
              </div>
              <p>{t("demo.dialog.processing")}</p>
              <div className="prog" />
            </div>
            <div className="d-done" data-ddone>
              <svg className="d-check" viewBox="0 0 52 52" aria-hidden="true">
                <circle cx="26" cy="26" r="23" />
                <path d="M15 27l7 7 15-16" />
              </svg>
              <p className="d-msg">{t("demo.dialog.done")}</p>
              <span className="d-file">
                <FileDown className="ic" />
                <b className="mono">{t("demo.dialog.filename")}</b>
                <em className="mono">{t("demo.dialog.pages", { n: 6 })}</em>
              </span>
            </div>
          </div>
        </div>
        <svg className="cur" data-cur viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 2l16 9-7 2-3 7z" fill="#16181d" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="demo-shadow" aria-hidden="true" />
    </div>
  );
}
