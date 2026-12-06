
import {
  db,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from "./firebase-config.js";

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const scrollProgress = document.getElementById("scrollProgress");
const backTop = document.getElementById("backTop");

menuToggle?.addEventListener("click", () => navLinks.classList.toggle("open"));

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

function handleScroll() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  backTop.classList.toggle("show", window.scrollY > 400);
}

window.addEventListener("scroll", handleScroll);
handleScroll();

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

document.getElementById("year").textContent = new Date().getFullYear();

async function loadPublicProjects() {
  const grid = document.getElementById("portfolioGrid");

  try {
    const snapshot = await getDocs(
      query(collection(db, "projects"), orderBy("createdAt", "desc"))
    );

    if (snapshot.empty) return;

    grid.innerHTML = "";

    snapshot.forEach(item => {
      const project = item.data();
      const card = document.createElement("article");
      card.className = "portfolio-card reveal";

      const imageWrap = document.createElement("div");
      imageWrap.className = "portfolio-image";

      const image = document.createElement("img");
      image.src = project.image;
      image.alt = `Gambar proyek ${project.title || "website"}`;
      image.loading = "lazy";
      image.onerror = () => {
        image.src = "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80";
      };

      const tag = document.createElement("span");
      tag.className = "project-tag";
      tag.textContent = "PORTOFOLIO";

      imageWrap.append(image, tag);

      const info = document.createElement("div");
      info.className = "portfolio-info";

      const textWrap = document.createElement("div");
      const category = document.createElement("span");
      category.textContent = project.category || "PROYEK WEBSITE";

      const title = document.createElement("h3");
      title.textContent = project.title || "Proyek website";

      textWrap.append(category, title);

      if (project.link) {
        const link = document.createElement("a");
        link.className = "project-arrow";
        link.href = project.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "↗";
        link.setAttribute("aria-label", "Lihat proyek");
        info.append(textWrap, link);
      } else {
        info.append(textWrap);
      }

      card.append(imageWrap, info);
      grid.append(card);
      revealObserver.observe(card);
    });
  } catch (error) {
    console.error("Portofolio belum dapat dimuat:", error);
  }
}

loadPublicProjects();

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

contactForm.addEventListener("submit", async event => {
  event.preventDefault();

  const button = contactForm.querySelector("button[type='submit']");
  const data = new FormData(contactForm);

  const message = {
    nama: String(data.get("nama")).trim(),
    email: String(data.get("email")).trim(),
    layanan: String(data.get("layanan")).trim(),
    pesan: String(data.get("pesan")).trim(),
    status: "Baru",
    createdAt: serverTimestamp()
  };

  if (!message.nama || !message.email || !message.layanan || !message.pesan) {
    formStatus.textContent = "Mohon lengkapi semua kolom.";
    return;
  }

  button.disabled = true;
  button.textContent = "Mengirim...";
  formStatus.textContent = "";

  try {
    await addDoc(collection(db, "messages"), message);
    formStatus.textContent = "Pesan berhasil dikirim. Terima kasih!";
    contactForm.reset();
  } catch (error) {
    console.error(error);
    formStatus.textContent = "Pesan gagal dikirim. Silakan coba kembali.";
  } finally {
    button.disabled = false;
    button.innerHTML = 'Kirim Pesan <span>↗</span>';
  }
});
