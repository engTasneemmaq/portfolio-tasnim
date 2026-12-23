(function () {
  // 1. Theme toggle with localStorage persistence
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("tm-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("tm-theme", next);
    });
  }

  // 2. Dual CV dropdown menu
  const cvBtn = document.getElementById("cvMenuBtn");
  const cvMenu = document.getElementById("cvMenu");
  if (cvBtn && cvMenu) {
    cvBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = cvMenu.classList.toggle("open");
      cvBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", () => {
      cvMenu.classList.remove("open");
      cvBtn.setAttribute("aria-expanded", "false");
    });
  }

  // 3. Project category filters + balanced desktop grid span
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  function balanceProjectGrid() {
    const visible = projectCards.filter((card) => !card.classList.contains("hidden"));
    projectCards.forEach((card) => card.classList.remove("span-full"));
    if (visible.length > 0 && visible.length % 2 === 1) {
      visible[visible.length - 1].classList.add("span-full");
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.getAttribute("data-filter");
      projectCards.forEach((card) => {
        const cats = (card.getAttribute("data-cat") || "").split(" ");
        const show = target === "all" || cats.includes(target);
        card.classList.toggle("hidden", !show);
      });
      balanceProjectGrid();
    });
  });
  balanceProjectGrid();

  // 4. Interactive Evaluation Inspector Console
  const consoleBody = document.getElementById("consoleBody");
  const consoleStatus = document.getElementById("consoleStatus");
  const consoleTabs = document.querySelectorAll(".console-tab");
  const rerunBtn = document.getElementById("rerunBtn");

  const tabsData = {
    eval: {
      status: "STATUS: VERIFIED (no-network, unprivileged)",
      statusClass: "c-ok",
      html: `
        <div class="c-cmd">$ harness verify --mode separate --network none</div>
        <div class="c-row"><span>sandbox.isolation</span><span class="c-ok">2-container / uid=1000</span></div>
        <div class="c-row"><span>baseline.nop_gate</span><span class="c-ok">REJECTED (reward=0)</span></div>
        <div class="c-row"><span>reference.oracle_gate</span><span class="c-ok">PASSED 100% (reward=1)</span></div>
        <div class="c-row"><span>anti_reward_hacking</span><span class="c-ok">0 leaks / 0 tamper hits</span></div>
        <div class="c-row"><span>judge_calibration</span><span class="c-ok">5/5 expert match (100%)</span></div>
        <div class="c-row"><span>scoring.contract</span><span class="c-warn">must=1 · nice=1.0 · partial=1.00</span></div>
      `,
    },
    rag: {
      status: "STATUS: RRF RETRIEVAL GATE PASSED",
      statusClass: "c-ok",
      html: `
        <div class="c-cmd">$ pytest tests/eval_retrieval.py --rrf-k 60</div>
        <div class="c-row"><span>retrieval.sparse</span><span class="c-ok">BM25 lexical index ready</span></div>
        <div class="c-row"><span>retrieval.dense</span><span class="c-ok">Pinecone / ChromaDB active</span></div>
        <div class="c-row"><span>fusion.strategy</span><span class="c-ok">Reciprocal Rank Fusion</span></div>
        <div class="c-row"><span>grounding.citations</span><span class="c-ok">100% span-verified</span></div>
        <div class="c-row"><span>ci.regression_gate</span><span class="c-ok">GitHub Actions green</span></div>
        <div class="c-row"><span>service.runtime</span><span class="c-warn">FastAPI + Docker offline</span></div>
      `,
    },
    ml: {
      status: "STATUS: LEAKAGE TRAP DETECTED & ISOLATED",
      statusClass: "c-warn",
      html: `
        <div class="c-cmd">$ python audit_noshow.py --split chronological</div>
        <div class="c-row"><span>dataset.records</span><span class="c-ok">110,527 visits / 62,299 pts</span></div>
        <div class="c-row"><span>grid.evaluated</span><span class="c-ok">128 model/imbalance runs</span></div>
        <div class="c-row"><span>gb.strict_time_split</span><span class="c-ok">PR AUC 0.334 · ROC 0.732</span></div>
        <div class="c-row"><span>clinic.top_20_capture</span><span class="c-ok">37.5% missed visits (1.9x)</span></div>
        <div class="c-row"><span>audit.future_leakage</span><span class="c-err">ROC 0.971 -> BLOCKED</span></div>
        <div class="c-row"><span>bootstrap.ci_95</span><span class="c-ok">+0.057 PR AUC over wait-only</span></div>
      `,
    },
  };

  let currentTab = "eval";
  function renderTab(key, animate) {
    currentTab = key;
    const item = tabsData[key];
    if (!consoleBody || !item) return;
    if (animate) {
      consoleStatus.className = "c-warn";
      consoleStatus.textContent = "STATUS: RUNNING CHECKS...";
      consoleBody.style.opacity = "0.45";
      setTimeout(() => {
        consoleBody.innerHTML = item.html;
        consoleBody.style.opacity = "1";
        consoleStatus.className = item.statusClass;
        consoleStatus.textContent = item.status;
      }, 240);
    } else {
      consoleBody.innerHTML = item.html;
      consoleStatus.className = item.statusClass;
      consoleStatus.textContent = item.status;
    }
  }

  consoleTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      consoleTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderTab(tab.getAttribute("data-tab"), true);
    });
  });

  if (rerunBtn) {
    rerunBtn.addEventListener("click", () => renderTab(currentTab, true));
  }
  renderTab("eval", false);

  // 5. Copy email button
  const copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("tasneemmaq89@gmail.com");
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Email Copied!";
        setTimeout(() => {
          copyBtn.textContent = prev;
        }, 1800);
      } catch (_) {
        window.location.href = "mailto:tasneemmaq89@gmail.com";
      }
    });
  }
})();
