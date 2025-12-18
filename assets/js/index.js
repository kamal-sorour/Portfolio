function debounce(callback, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => callback.apply(this, args), delay);
    };
}

function initMobileMenu() {
    const navLinks = document.querySelector(".nav-links");
    const container = document.querySelector("#header .container");
    if (!navLinks || !container) return;

    const menuBtn = document.createElement("button");
    menuBtn.className = "mobile-menu-btn lg:hidden text-slate-900 dark:text-white text-2xl focus:outline-none";
    menuBtn.setAttribute("aria-label", "فتح القائمة");
    menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
    container.appendChild(menuBtn);

    const icon = menuBtn.querySelector("i");
    const toggleMenu = () => {
        const isActive = navLinks.classList.toggle("active");
        icon.className = isActive ? "fa-solid fa-times" : "fa-solid fa-bars";
        menuBtn.setAttribute("aria-label", isActive ? "إغلاق القائمة" : "فتح القائمة");
    };

    menuBtn.addEventListener("click", toggleMenu);
    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            icon.className = "fa-solid fa-bars";
        });
    });
}

function initScrollSpy() {
    const sections = document.querySelectorAll("section[id]");
    const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

    const onScroll = () => {
        let currentId = "";
        sections.forEach(s => {
            if (window.scrollY >= s.offsetTop - 100) currentId = s.id;
        });

        navItems.forEach(item => {
            item.classList.toggle("active", item.getAttribute("href") === `#${currentId}`);
        });
    };

    window.addEventListener("scroll", debounce(onScroll, 50));
    onScroll();
}

function initSettingsSidebar() {
    const sidebar = document.getElementById("settings-sidebar");
    const toggleBtn = document.getElementById("settings-toggle");
    const closeBtn = document.getElementById("close-settings");
    const resetBtn = document.getElementById("reset-settings");
    const fontOptions = document.querySelectorAll(".font-option");
    const colorsGrid = document.getElementById("theme-colors-grid");

    if (!sidebar || !toggleBtn) return;

    const themes = [
        { name: "Purple Blue", primary: "#6366f1", secondary: "#8b5cf6", accent: "#a855f7" },
        { name: "Pink Orange", primary: "#ec4899", secondary: "#f97316", accent: "#fb923c" },
        { name: "Green Emerald", primary: "#10b981", secondary: "#059669", accent: "#34d399" },
        { name: "Blue Cyan", primary: "#3b82f6", secondary: "#06b6d4", accent: "#22d3ee" },
        { name: "Red Rose", primary: "#ef4444", secondary: "#f43f5e", accent: "#fb7185" },
        { name: "Amber Orange", primary: "#f59e0b", secondary: "#ea580c", accent: "#fbbf24" }
    ];

    const setSidebarState = (isOpen) => {
        sidebar.classList.toggle("translate-x-full", !isOpen);
        toggleBtn.style.right = isOpen ? "20rem" : "0";
    };

    toggleBtn.onclick = () => setSidebarState(true);
    closeBtn.onclick = () => setSidebarState(false);

    document.onclick = (e) => {
        if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target) && !sidebar.classList.contains("translate-x-full")) {
            setSidebarState(false);
        }
    };

    const applyFont = (font) => {
        document.body.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
        document.body.classList.add(`font-${font}`);
        fontOptions.forEach(opt => {
            const isMatch = opt.dataset.font === font;
            opt.classList.toggle("active", isMatch);
            opt.classList.toggle("border-primary", isMatch);
        });
        localStorage.setItem("selectedFont", font);
    };

    fontOptions.forEach(opt => opt.onclick = () => applyFont(opt.dataset.font));

    if (colorsGrid) {
        colorsGrid.innerHTML = "";
        themes.forEach(t => {
            const btn = document.createElement("button");
            btn.className = "color-swatch w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-slate-200 dark:border-slate-700 shadow-sm";
            btn.style.background = `linear-gradient(135deg, ${t.primary}, ${t.secondary})`;
            btn.onclick = () => {
                applyThemeColors(t.primary, t.secondary, t.accent);
                localStorage.setItem("selectedTheme", JSON.stringify(t));
                document.querySelectorAll(".color-swatch").forEach(b => b.classList.remove("ring-4", "ring-primary", "ring-offset-2", "dark:ring-offset-slate-900"));
                btn.classList.add("ring-4", "ring-primary", "ring-offset-2", "dark:ring-offset-slate-900");
            };
            colorsGrid.appendChild(btn);
        });
    }

    resetBtn?.addEventListener("click", () => {
        localStorage.removeItem("selectedTheme");
        localStorage.removeItem("selectedFont");
        applyFont("tajawal");
        applyThemeColors(themes[0].primary, themes[0].secondary, themes[0].accent);
        setSidebarState(false);
    });

    applyFont(localStorage.getItem("selectedFont") || "tajawal");
}

function applyThemeColors(primary, secondary, accent) {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", primary);
    root.style.setProperty("--color-secondary", secondary);
    root.style.setProperty("--color-accent", accent);

    document.querySelectorAll('[style*="linear-gradient"]:not(#theme-colors-grid button)').forEach(el => {
        if (el.style.background.includes("linear-gradient")) {
            el.style.background = `linear-gradient(135deg, ${primary}, ${secondary})`;
        }
    });
}

function initDarkMode() {
    const btn = document.getElementById("theme-toggle-button");
    if (!btn) return;
    const html = document.documentElement;
    html.classList.toggle("dark", (localStorage.getItem("theme") || "dark") === "dark");

    btn.onclick = () => {
        const isDark = html.classList.toggle("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
    };
}

function initPortfolioFilter() {
    const filters = document.querySelectorAll(".portfolio-filter");
    const items = document.querySelectorAll(".portfolio-item");
    if (!filters.length || !items.length) return;

    filters.forEach(btn => {
        btn.onclick = function() {
            const val = this.dataset.filter;
            filters.forEach(b => b.classList.remove("active", "bg-linear-to-r", "from-primary", "text-white"));
            this.classList.add("active", "bg-linear-to-r", "from-primary", "text-white");

            items.forEach(item => {
                item.style.opacity = "0";
                item.style.transform = "scale(0.8)";
                setTimeout(() => {
                    const cat = item.dataset.category;
                    item.style.display = (val === "all" || cat === val) ? "block" : "none";
                    setTimeout(() => {
                        if (val === "all" || cat === val) {
                            item.style.opacity = "1";
                            item.style.transform = "scale(1)";
                        }
                    }, 50);
                }, 300);
            });
        };
    });
}

function initScrollToTop() {
    const btn = document.getElementById("scroll-to-top");
    if (!btn) return;

    window.addEventListener("scroll", debounce(() => {
        const isVisible = window.scrollY > 300;
        btn.classList.toggle("opacity-100", isVisible);
        btn.classList.toggle("visible", isVisible);
        btn.classList.toggle("opacity-0", !isVisible);
        btn.classList.toggle("invisible", !isVisible);
    }, 100));

    btn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
}

function initContactForm() {
    const form = document.querySelector("#contact form");
    if (!form) return;

    form.onsubmit = (e) => {
        e.preventDefault();
        let valid = true;
        form.querySelectorAll(".error-message").forEach(m => m.remove());
        form.querySelectorAll(".border-red-500").forEach(el => el.classList.remove("border-red-500"));

        const name = form.querySelector('input[type="text"]');
        const email = form.querySelector('input[type="email"]');
        const msg = form.querySelector("textarea");

        const showError = (el, m) => {
            el.classList.add("border-red-500");
            const p = document.createElement("p");
            p.className = "error-message text-red-400 text-sm mt-1";
            p.textContent = m;
            el.parentElement.appendChild(p);
            valid = false;
        };

        if (!name.value.trim()) showError(name, "يرجى إدخال الاسم");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) showError(email, "بريد إلكتروني غير صحيح");
        if (msg.value.trim().length < 10) showError(msg, "الرسالة قصيرة جداً");

        if (valid) {
            showPopup();
            form.reset();
        }
    };

    function showPopup() {
        const div = document.createElement("div");
        div.className = "fixed inset-0 flex items-center justify-center z-50 bg-slate-950/80 backdrop-blur-sm";
        div.innerHTML = `<div class="bg-slate-800 p-8 rounded-2xl text-center border border-slate-700 shadow-2xl">
            <div class="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"><i class="fa-solid fa-check text-white text-2xl"></i></div>
            <h3 class="text-xl font-bold mb-2">تم الإرسال بنجاح!</h3>
            <button class="bg-primary px-6 py-2 rounded-lg mt-4">حسناً</button>
        </div>`;
        document.body.appendChild(div);
        div.querySelector("button").onclick = () => div.remove();
        setTimeout(() => div.remove(), 5000);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    initScrollSpy();
    initSettingsSidebar();
    initDarkMode();
    initPortfolioFilter();
    initScrollToTop();
    initContactForm();
    
    const saved = localStorage.getItem("selectedTheme");
    if (saved) {
        const t = JSON.parse(saved);
        applyThemeColors(t.primary, t.secondary, t.accent);
    }
    console.log("كله زي الفل");
});