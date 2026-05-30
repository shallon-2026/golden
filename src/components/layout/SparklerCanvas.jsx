import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';

const SparklerCanvas = forwardRef((props, ref) => {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const rafRef    = useRef(null);

  const COLORS = ['#FFF', '#FFD700', '#D4AF37', '#F3E5AB', '#B8860B', '#FFF5CC'];

  class Spark {
    constructor(x, y, force = 1, upward = false) {
      this.x     = x;
      this.y     = y;
      this.size  = Math.random() * 4 + 1;
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 8 + 2) * force;
      this.vx    = Math.cos(angle) * speed;
      this.vy    = upward ? -(Math.random() * 16 + 6) : Math.sin(angle) * speed;
      this.gravity = upward ? 0.07 : 0.14;
      this.life  = 1.0;
      this.decay = Math.random() * 0.022 + 0.012;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.trail = [];
    }
    update() {
      this.trail.push({ x: this.x, y: this.y, alpha: this.life });
      if (this.trail.length > 5) this.trail.shift();
      this.x += this.vx;
      this.y += this.vy;
      this.vy += this.gravity;
      this.vx *= 0.97;
      this.vy *= 0.97;
      this.life -= this.decay;
    }
    draw(ctx) {
      // Draw trail
      this.trail.forEach((t, i) => {
        ctx.save();
        ctx.globalAlpha = (t.alpha * i) / this.trail.length * 0.4;
        ctx.beginPath();
        ctx.arc(t.x, t.y, this.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
      });
      // Draw main spark (diamond shape)
      ctx.save();
      ctx.globalAlpha = this.life;
      ctx.beginPath();
      ctx.moveTo(this.x,             this.y - this.size);
      ctx.lineTo(this.x + this.size, this.y);
      ctx.lineTo(this.x,             this.y + this.size);
      ctx.lineTo(this.x - this.size, this.y);
      ctx.closePath();
      ctx.fillStyle   = this.color;
      ctx.shadowColor = '#FFFACD';
      ctx.shadowBlur  = 15;
      ctx.fill();
      ctx.restore();
    }
  }

  const spawnExplosion = useCallback((x, y, count = 35, force = 1, upward = false) => {
    for (let i = 0; i < count; i++) {
      sparksRef.current.push(new Spark(x, y, force, upward));
    }
  }, []);

  const spawnTrail = useCallback((x, y) => {
    if (Math.random() > 0.4) return;
    sparksRef.current.push(new Spark(x, y, 0.35));
  }, []);

  // Expose methods to parent
  useImperativeHandle(ref, () => ({ spawnExplosion, spawnTrail }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        s.update();
        if (s.life <= 0) sparksRef.current.splice(i, 1);
        else s.draw(ctx);
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Mouse/touch interaction
    const handleMove = (e) => {
      const x = e.clientX ?? e.touches?.[0]?.clientX;
      const y = e.clientY ?? e.touches?.[0]?.clientY;
      if (x && y) spawnTrail(x, y);
    };
    const handleClick = (e) => {
      spawnExplosion(e.clientX, e.clientY, 25, 1.1);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleClick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mousedown', handleClick);
    };
  }, [spawnExplosion, spawnTrail]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[999]"
      aria-hidden="true"
    />
  );
});

SparklerCanvas.displayName = 'SparklerCanvas';
export default SparklerCanvas;