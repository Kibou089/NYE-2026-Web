 // Target waktu terkunci ke WITA (UTC+8)
        let targetDate = new Date("2027-01-01T00:00:00+08:00").getTime();
        let fireworksActive = false;
        let timer = null;

        const daysEl = document.getElementById("days");
        const hoursEl = document.getElementById("hours");
        const minutesEl = document.getElementById("minutes");
        const secondsEl = document.getElementById("seconds");
        const titleEl = document.getElementById("title");
        
        function updateCountdown() {
            const now = Date.now();
            const distance = targetDate - now;

            // Jika waktu habis (<= 0): kembalikan tata letak semula + nyalakan kembang api
            if (distance <= 0) {
                document.body.classList.remove("final-countdown");
                titleEl.innerText = "🎉 Happy New Year 2027! 🎉";
                daysEl.style.fontSize = "14rem";
                hoursEl.style.fontSize = "14rem";
                minutesEl.style.fontSize = "14rem";
                secondsEl.style.fontSize = "14rem";
                startFireworks();
                clearInterval(timer);
                timeNow();
                setInterval(timeNow, 200);
                return;
            }

            // Total detik tersisa (pembulatan ke atas agar angka 10, 9, ... 1 tampil utuh)
            const totalSecondsLeft = Math.ceil(distance / 1000);

            // Masuk mode fokus 10 detik terakhir
            if (totalSecondsLeft <= 10) {
                document.body.classList.add("final-countdown");
                secondsEl.innerText = totalSecondsLeft;
            } else {
                document.body.classList.remove("final-countdown");
                const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);

                daysEl.innerText = String(days).padStart(2, '0');
                hoursEl.innerText = String(hours).padStart(2, '0');
                minutesEl.innerText = String(minutes).padStart(2, '0');
                secondsEl.innerText = String(seconds).padStart(2, '0');
            }
        }

        // Jam saat ini
         function timeNow() {
                const now = new Date();
                daysEl.innerText = "000";
                hoursEl.innerText = String(now.getHours()).padStart(2, '0');
                minutesEl.innerText = String(now.getMinutes()).padStart(2, '0');
                secondsEl.innerText = String(now.getSeconds()).padStart(2, '0');
        }


        // Jalankan countdown
        updateCountdown();
        timer = setInterval(updateCountdown, 200);

        // Tombol tes 10 detik terakhir
        document.getElementById("testBtn").addEventListener("click", () => {
            fireworksActive = false;
            particles.length = 0;
            rockets.length = 0;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            titleEl.innerText = "🎉 Happy New Year 2027! 🎉";
            targetDate = Date.now() + 10000;
            clearInterval(timer);
            updateCountdown();
            timer = setInterval(updateCountdown, 200);
        });

        // === ANIMASI KEMBANG API CANVAS ===
        const canvas = document.getElementById("fireworks");
        const ctx = canvas.getContext("2d");

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener("resize", resizeCanvas);
        resizeCanvas();

        const rockets = [];
        const particles = [];
        const colors = ["#ff4d6d", "#facc15", "#38bdf8", "#4ade80", "#c084fc", "#fb923c", "#ffffff"];

        function createRocket() {
            const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
            const y = canvas.height;
            const targetY = Math.random() * canvas.height * 0.45 + canvas.height * 0.1;
            const color = colors[Math.floor(Math.random() * colors.length)];
            rockets.push({
                x, y,
                targetY,
                vy: -(Math.random() * 4 + 7),
                color
            });
        }

        function explode(x, y, color) {
            const count = 65;
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 / count) * i + (Math.random() - 0.5) * 0.2;
                const speed = Math.random() * 5 + 1.5;
                particles.push({
                    x, y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    alpha: 1,
                    decay: Math.random() * 0.015 + 0.01,
                    color
                });
            }
        }

        function animateFireworks() {
            if (!fireworksActive && particles.length === 0 && rockets.length === 0) return;

            ctx.fillStyle = "rgba(9, 13, 22, 0.22)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Meluncurkan roket baru secara acak
            if (fireworksActive && Math.random() < 0.06) {
                createRocket();
            }

            // Update roket
            for (let i = rockets.length - 1; i >= 0; i--) {
                const r = rockets[i];
                r.y += r.vy;
                ctx.beginPath();
                ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
                ctx.fillStyle = r.color;
                ctx.fill();

                if (r.y <= r.targetY) {
                    explode(r.x, r.y, r.color);
                    rockets.splice(i, 1);
                }
            }

            // Update percikan kembang api
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.04; // gravitasi ringan
                p.alpha -= p.decay;

                if (p.alpha <= 0) {
                    particles.splice(i, 1);
                } else {
                    ctx.save();
                    ctx.globalAlpha = p.alpha;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                    ctx.fillStyle = p.color;
                    ctx.fill();
                    ctx.restore();
                }
            }

            requestAnimationFrame(animateFireworks);
        }

        function startFireworks() {
            if (fireworksActive)return;
            fireworksActive = true;
            // Tembakkan 3 roket pertama secara langsung biar meriah di detik 0
            createRocket();
            createRocket();
            createRocket();
            animateFireworks();
        }