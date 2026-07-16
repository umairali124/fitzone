/* ==========================================================================
   FITZONE - SCRIPT.JS
   This single file is included on every page. Each section checks
   whether the relevant HTML elements exist before running, so it is
   safe to load on any page without causing errors.
   ========================================================================== */

/* ---------------------------------------------------------------
   1. STICKY NAVBAR + MOBILE MENU TOGGLE
   --------------------------------------------------------------- */
const navbar = document.querySelector(".navbar");
const hamburger = document.querySelector(".hamburger");
const navLinks = document.querySelector(".nav-links");

// Add a "scrolled" style to the navbar once the user scrolls down a bit
if (navbar) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });
}

// Open / close the mobile hamburger menu
if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  // Close mobile menu automatically when a link is clicked
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("open");
      navLinks.classList.remove("open");
    });
  });
}

/* ---------------------------------------------------------------
   2. HIGHLIGHT ACTIVE NAV LINK BASED ON CURRENT PAGE
   --------------------------------------------------------------- */
(function highlightActiveLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const linkPage = link.getAttribute("href");
    if (linkPage === currentPage) {
      link.classList.add("active");
    }
  });
})();

/* ---------------------------------------------------------------
   3. SCROLL-REVEAL ANIMATIONS
   Any element with the class "reveal" will fade + slide into view
   the first time it enters the viewport. Uses IntersectionObserver,
   a built-in browser API (no library needed).
   --------------------------------------------------------------- */
const revealElements = document.querySelectorAll(".reveal");
if (revealElements.length > 0 && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target); // animate only once
        }
      });
    },
    { threshold: 0.15 }
  );
  revealElements.forEach((el) => revealObserver.observe(el));
}

/* ---------------------------------------------------------------
   4. ANIMATED COUNTER (used for hero stats like "500+ Members")
   Add data-target="500" to any element with class "count-up"
   --------------------------------------------------------------- */
const counters = document.querySelectorAll(".count-up");
if (counters.length > 0 && "IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target, 10) || 0;
          let current = 0;
          const step = Math.max(1, Math.ceil(target / 60));
          const timer = setInterval(() => {
            current += step;
            if (current >= target) {
              current = target;
              clearInterval(timer);
            }
            el.textContent = current + (el.dataset.suffix || "");
          }, 25);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => counterObserver.observe(c));
}

/* ---------------------------------------------------------------
   5. IMAGE / TESTIMONIAL SLIDER
   Works for any element with class "slider" that follows the
   markup pattern used in index.html / gallery.html
   --------------------------------------------------------------- */
document.querySelectorAll(".slider").forEach((slider) => {
  const track = slider.querySelector(".slider-track");
  const slides = slider.querySelectorAll(".slider-slide");
  const prevBtn = slider.querySelector(".slider-prev");
  const nextBtn = slider.querySelector(".slider-next");
  const dotsWrap = slider.querySelector(".slider-dots");
  let index = 0;

  if (!track || slides.length === 0) return;

  // Build the dot indicators dynamically based on number of slides
  if (dotsWrap) {
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.classList.add("slider-dot");
      if (i === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToSlide(i));
      dotsWrap.appendChild(dot);
    });
  }

  function updateSlider() {
    track.style.transform = `translateX(-${index * 100}%)`;
    if (dotsWrap) {
      dotsWrap.querySelectorAll(".slider-dot").forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
      });
    }
  }

  function goToSlide(i) {
    index = (i + slides.length) % slides.length;
    updateSlider();
  }

  if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(index + 1));
  if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(index - 1));

  // Auto-play the slider every 5 seconds
  setInterval(() => goToSlide(index + 1), 5000);
});

/* ---------------------------------------------------------------
   6. BMI CALCULATOR
   Formula: BMI = weight(kg) / (height(m) * height(m))
   --------------------------------------------------------------- */
const bmiForm = document.getElementById("bmi-form");
if (bmiForm) {
  const bmiNumberEl = document.getElementById("bmi-number");
  const bmiCategoryEl = document.getElementById("bmi-category");
  const bmiResultCard = document.getElementById("bmi-result-card");
  const bmiPointer = document.getElementById("bmi-pointer");

  bmiForm.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading

    // Read values typed by the user
    const heightCm = parseFloat(document.getElementById("bmi-height").value);
    const weightKg = parseFloat(document.getElementById("bmi-weight").value);

    if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
      alert("Please enter valid height and weight values.");
      return;
    }

    // Convert height from cm to meters, then apply the BMI formula
    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    const bmiRounded = bmi.toFixed(1);

    // Work out the BMI category
    let category = "";
    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 25) category = "Normal";
    else if (bmi < 30) category = "Overweight";
    else category = "Obese";

    // Show the result on the page
    bmiResultCard.style.display = "block";
    bmiNumberEl.textContent = bmiRounded;
    bmiCategoryEl.textContent = category;

    // Move the little pointer along the color scale (0 to 100%)
    if (bmiPointer) {
      const percent = Math.min(100, Math.max(0, ((bmi - 10) / (40 - 10)) * 100));
      bmiPointer.style.left = percent + "%";
    }

    // If the user is logged in, save this result to their Firestore BMI history
    if (typeof auth !== "undefined" && auth.currentUser) {
      saveBmiToHistory(bmiRounded, category, weightKg, heightCm);
    }
  });
}

// Saves one BMI entry into /users/{uid}/bmiHistory/{entryId}
function saveBmiToHistory(bmi, category, weight, height) {
  const uid = auth.currentUser.uid;
  db.collection("users")
    .doc(uid)
    .collection("bmiHistory")
    .add({
      bmi: Number(bmi),
      category: category,
      weight: weight,
      height: height,
      date: firebase.firestore.FieldValue.serverTimestamp(),
    })
    .catch((err) => console.error("Error saving BMI history:", err));
}

/* ---------------------------------------------------------------
   7. CONTACT FORM -> Saves message to Firestore ("contactMessages")
   --------------------------------------------------------------- */
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const contactMsg = document.getElementById("contact-form-msg");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
      showFormMessage(contactMsg, "Please fill in every field.", "error");
      return;
    }

    const submitBtn = contactForm.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    // Save the message into the "contactMessages" collection in Firestore
    db.collection("contactMessages")
      .add({
        name,
        email,
        message,
        sentAt: firebase.firestore.FieldValue.serverTimestamp(),
      })
      .then(() => {
        showFormMessage(contactMsg, "Message sent! We'll get back to you soon.", "success");
        contactForm.reset();
      })
      .catch((err) => {
        showFormMessage(contactMsg, "Something went wrong: " + err.message, "error");
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      });
  });
}

// Small helper used by several forms to display a success/error box
function showFormMessage(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.classList.remove("success", "error", "show");
  el.classList.add(type, "show");
}

/* ---------------------------------------------------------------
   8. REGISTER FORM -> Firebase Authentication + Firestore user doc
   --------------------------------------------------------------- */
const registerForm = document.getElementById("register-form");
if (registerForm) {
  const registerMsg = document.getElementById("register-form-msg");

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    if (!name || !email || !password) {
      showFormMessage(registerMsg, "Please fill in every field.", "error");
      return;
    }
    if (password.length < 6) {
      showFormMessage(registerMsg, "Password must be at least 6 characters.", "error");
      return;
    }

    const submitBtn = registerForm.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    submitBtn.textContent = "Creating account...";

    // Step 1: Create the user in Firebase Authentication
    auth
      .createUserWithEmailAndPassword(email, password)
      .then((userCredential) => {
        const user = userCredential.user;

        // Step 2: Update the Auth profile with the user's name
        return user.updateProfile({ displayName: name }).then(() => {
          // Step 3: Create a matching document in Firestore "users" collection
          return db.collection("users").doc(user.uid).set({
            name: name,
            email: email,
            photoURL: "",
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          });
        });
      })
      .then(() => {
        showFormMessage(registerMsg, "Account created! Redirecting...", "success");
        setTimeout(() => (window.location.href = "dashboard.html"), 1200);
      })
      .catch((err) => {
        showFormMessage(registerMsg, err.message, "error");
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Account";
      });
  });
}

/* ---------------------------------------------------------------
   9. LOGIN FORM -> Firebase Authentication sign in
   --------------------------------------------------------------- */
const loginForm = document.getElementById("login-form");
if (loginForm) {
  const loginMsg = document.getElementById("login-form-msg");

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (!email || !password) {
      showFormMessage(loginMsg, "Please enter your email and password.", "error");
      return;
    }

    const submitBtn = loginForm.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";

    auth
      .signInWithEmailAndPassword(email, password)
      .then(() => {
        showFormMessage(loginMsg, "Login successful! Redirecting...", "success");
        setTimeout(() => (window.location.href = "dashboard.html"), 900);
      })
      .catch((err) => {
        showFormMessage(loginMsg, err.message, "error");
        submitBtn.disabled = false;
        submitBtn.textContent = "Login";
      });
  });
}

/* ---------------------------------------------------------------
   10. LOGOUT BUTTON (appears in navbar when logged in, and dashboard)
   --------------------------------------------------------------- */
document.querySelectorAll(".logout-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    auth.signOut().then(() => {
      window.location.href = "login.html";
    });
  });
});

/* ---------------------------------------------------------------
   11. NAVBAR AUTH STATE
   Show "Login/Register" if logged out, show "Dashboard/Logout" if
   logged in. Runs on every page automatically.
   --------------------------------------------------------------- */
const navAuthArea = document.getElementById("nav-auth-area");
if (typeof auth !== "undefined" && navAuthArea) {
  auth.onAuthStateChanged((user) => {
    if (user) {
      navAuthArea.innerHTML = `
        <a href="dashboard.html" class="btn btn-outline btn-sm">Dashboard</a>
        <button class="btn btn-primary btn-sm logout-btn">Logout</button>
      `;
      // Re-attach the logout listener since this button was just created
      navAuthArea.querySelector(".logout-btn").addEventListener("click", () => {
        auth.signOut().then(() => (window.location.href = "index.html"));
      });
    } else {
      navAuthArea.innerHTML = `
        <a href="login.html" class="btn btn-outline btn-sm">Login</a>
        <a href="register.html" class="btn btn-primary btn-sm">Register</a>
      `;
    }
  });
}

/* ---------------------------------------------------------------
   12. DASHBOARD PAGE LOGIC
   Loads the logged-in user's profile, BMI history and workout plans.
   Redirects to login.html if nobody is logged in.
   --------------------------------------------------------------- */
const dashboardRoot = document.getElementById("dashboard-root");
if (dashboardRoot && typeof auth !== "undefined") {
  auth.onAuthStateChanged((user) => {
    if (!user) {
      // Not logged in -> send back to the login page
      window.location.href = "login.html";
      return;
    }
    loadUserProfile(user);
    loadBmiHistory(user);
    loadWorkoutPlans(user);
  });
}

// Fill in name / email / profile picture from Firestore + Auth
function loadUserProfile(user) {
  document.getElementById("dash-user-name").textContent = user.displayName || "FitZone Member";
  document.getElementById("dash-user-email").textContent = user.email;

  const picEl = document.getElementById("dash-user-pic");
  db.collection("users")
    .doc(user.uid)
    .get()
    .then((doc) => {
      if (doc.exists && doc.data().photoURL) {
        picEl.src = doc.data().photoURL;
      }
    });
}

// Load BMI history list, newest first
function loadBmiHistory(user) {
  const listEl = document.getElementById("bmi-history-list");
  if (!listEl) return;

  db.collection("users")
    .doc(user.uid)
    .collection("bmiHistory")
    .orderBy("date", "desc")
    .limit(10)
    .get()
    .then((snapshot) => {
      if (snapshot.empty) {
        listEl.innerHTML = `<div class="empty-state">No BMI records yet. Try the <a href="bmi.html" style="color:var(--green)">BMI Calculator</a>.</div>`;
        return;
      }
      listEl.innerHTML = "";
      snapshot.forEach((doc) => {
        const data = doc.data();
        const dateStr = data.date ? data.date.toDate().toLocaleDateString() : "";
        listEl.innerHTML += `
          <div class="bmi-history-item">
            <span>${dateStr}</span>
            <span><strong>${data.bmi}</strong> · ${data.category}</span>
          </div>
        `;
      });
    })
    .catch((err) => console.error("Error loading BMI history:", err));
}

// Load saved workout plans
function loadWorkoutPlans(user) {
  const listEl = document.getElementById("workout-plans-list");
  if (!listEl) return;

  db.collection("users")
    .doc(user.uid)
    .collection("workoutPlans")
    .orderBy("savedAt", "desc")
    .get()
    .then((snapshot) => {
      if (snapshot.empty) {
        listEl.innerHTML = `<div class="empty-state">No saved workout plans yet. Browse <a href="programs.html" style="color:var(--green)">Programs</a> and save one!</div>`;
        return;
      }
      listEl.innerHTML = "";
      snapshot.forEach((doc) => {
        const data = doc.data();
        listEl.innerHTML += `
          <div class="workout-plan-item">
            <div>
              <h4>${data.title}</h4>
              <p>${data.description}</p>
            </div>
          </div>
        `;
      });
    })
    .catch((err) => console.error("Error loading workout plans:", err));
}

// Buttons on programs.html with class "save-plan-btn" save that plan
// to the logged-in user's workoutPlans collection.
document.querySelectorAll(".save-plan-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (typeof auth === "undefined" || !auth.currentUser) {
      alert("Please login first to save a workout plan.");
      window.location.href = "login.html";
      return;
    }
    const title = btn.dataset.title;
    const description = btn.dataset.description;

    db.collection("users")
      .doc(auth.currentUser.uid)
      .collection("workoutPlans")
      .add({
        title,
        description,
        savedAt: firebase.firestore.FieldValue.serverTimestamp(),
      })
      .then(() => {
        btn.textContent = "Saved ✓";
        btn.disabled = true;
      })
      .catch((err) => alert("Error saving plan: " + err.message));
  });
});

/* ---------------------------------------------------------------
   13. PROFILE PICTURE UPLOAD (Firebase Storage)
   --------------------------------------------------------------- */
const profilePicInput = document.getElementById("profile-pic-input");
if (profilePicInput) {
  profilePicInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const user = auth.currentUser;
    if (!user) return;

    const picEl = document.getElementById("dash-user-pic");
    const statusEl = document.getElementById("profile-pic-status");
    if (statusEl) statusEl.textContent = "Uploading...";

    // Create a reference like: profilePictures/<uid>.jpg
    const storageRef = storage.ref(`profilePictures/${user.uid}`);

    storageRef
      .put(file)
      .then(() => storageRef.getDownloadURL())
      .then((url) => {
        // Save the picture URL to Firestore so it persists next time
        return db.collection("users").doc(user.uid).update({ photoURL: url }).then(() => url);
      })
      .then((url) => {
        picEl.src = url;
        if (statusEl) statusEl.textContent = "Profile picture updated!";
      })
      .catch((err) => {
        if (statusEl) statusEl.textContent = "Upload failed: " + err.message;
      });
  });
}