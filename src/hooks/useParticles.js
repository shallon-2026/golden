import { useRef, useEffect, useCallback } from 'react';

class SparkParticle {
  constructor(x, y, color, speedScale = 1, upward = false) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 3.5 + 1;
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 7 + 2) * speedScale;
    this.vx = Math.cos(angle) * speed;
    this.vy = upward ? -(Math.random() * 15 + 5) : Math.sin(angle) * speed;
    this.gravity = upward ? 0.06 : 0.13;
    this.life    = 1.0;
    this.decay   = Math.random() * 0.02 + 0.015;
    this.color   = color;
    this.upward  = upward;
  }
  update() {
    this.x  += this.vx;
    this.y  += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.98;
    this.vy *= 0.98;
    this.life -= this.decay;
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.beginPath();
    ctx.moveTo(this.x,                  this.y - this.size);
    ctx.lineTo(this.x + this.size,      this.y);
    ctx.lineTo(this.x,                  this.y + this.size);
    ctx.lineTo(this.x - this.size,      this.y);
    ctx.closePath();
    ctx.fillStyle   = this.color;
    ctx.shadowColor = '#FFF5CC';
    ctx.shadowBlur  = 10;
    ctx.fill();
    ctx.restore();
  }
}

class DustParticle {
  constructor(w, h) {
    this.reset(w, h);
  }
  reset(w, h) {
    this.x      = Math.random() * w;
    this.y      = Math.random() * h;
    this.size   = Math.random() * 2 + 0.5;
    this.speedX = Math.random() * 0.4 - 0.2;
    this.speedY = Math.random() * 0.5 + 0.2;
    this.alpha  = Math.random() * 0.5 + 0.1;
    this.w      = w;
    this.h      = h;
  }
  update() {
    this.x += this.speedX;
    this.y -= this.speedY;
    if (this.y < 0) { this.reset(this.w, this.h); this.y = this.h; }
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle  = '#D4AF37';
    ctx.shadowColor= '#FFD700';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }
}

export const useParticles = (canvasRef) => {
  const sparksRef = useRef([]);
  const dustRef   = useRef([]);
  const rafRef    = useRef(null);

  const GOLD_COLORS = ['#FFF', '#FDF5E6', '#FFD700', '#D4AF37', '#B8860B', '#F3E5AB'];

  const spawnExplosion = useCallback((x, y, count = 30, force = 1, upward = false) => {
    for (let i = 0; i < count; i++) {
      const color = GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)];
      sparksRef.current.push(new SparkParticle(x, y, color, force, upward));
    }
  }, []);

  const spawnTrail = useCallback((x, y) => {
    if (Math.random() > 0.3) return; // Throttle
    const color = GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)];
    sparksRef.current.push(new SparkParticle(x, y, color, 0.4));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;

      // Rebuild dust on resize
      dustRef.current = Array.from({ length: 60 }, () =>
        new DustParticle(canvas.width, canvas.height)
      );
    };

    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dust
      dustRef.current.forEach(p => { p.update(); p.draw(ctx); });

      // Sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const p = sparksRef.current[i];
        p.update();
        if (p.life <= 0) { sparksRef.current.splice(i, 1); }
        else { p.draw(ctx); }
      }

      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [canvasRef]);

  return { spawnExplosion, spawnTrail };
};