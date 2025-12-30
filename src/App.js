import './App.css';
import React, { useEffect, useRef, useState } from 'react';

function App() {
  const canvasRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isClicking, setIsClicking] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // Custom Cursor Effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      requestAnimationFrame(() => {
        setCursorPos({ x: e.clientX, y: e.clientY });
      });
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    // Detect hovering over interactive elements
    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => setIsHovering(false);

    const interactiveElements = document.querySelectorAll('a, button, .btn, .skill-category, .project-card, .contact-item, .social-link');
    
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    });

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      interactiveElements.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Particle system for animated background
    const particles = [];
    const particleCount = 100;

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 3 - 1.5;
        this.speedY = Math.random() * 3 - 1.5;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas.width) this.x = 0;
        else if (this.x < 0) this.x = canvas.width;

        if (this.y > canvas.height) this.y = 0;
        else if (this.y < 0) this.y = canvas.height;
      }

      draw() {
        ctx.fillStyle = 'rgba(147, 51, 234, 0.5)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Golden Avatar Characters
    const avatars = [];
    // Get the exact color from CSS variable --border (same as the gradient text)
    const goldColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || 'hsl(40, 65%, 80%)';

    class Avatar {
      constructor() {
        this.x = Math.random() * canvas.width;
        // Spread avatars across the entire screen height (from top to bottom)
        this.y = 100 + Math.random() * (canvas.height - 200);
        this.size = 20 + Math.random() * 15; // Increased size for better visibility
        this.type = Math.floor(Math.random() * 15); // 15 different life activities!
        this.speed = this.type === 0 ? 2 + Math.random() * 2 : 0.5 + Math.random() * 0.5;
        this.animationFrame = 0;
        this.animationSpeed = 0.1 + Math.random() * 0.1;
        this.direction = Math.random() > 0.5 ? 1 : -1;
        
        // Animation states
        this.floatOffset = Math.random() * Math.PI * 2;
        this.floatSpeed = 0.02 + Math.random() * 0.02;
        this.workPhase = 0;
        this.stateTimer = 0;
        this.particleTimer = 0;
      }

      isInHeroArea() {
        // Check if avatar is in the hero section area (first viewport)
        // Hero section is typically the first 100vh of the page
        const heroHeight = canvas.height;
        const scrollY = window.scrollY;
        
        // Calculate the actual position on the page
        const absoluteY = this.y + scrollY;
        
        // Hero content area (center of screen with some margin)
        const heroContentTop = scrollY + canvas.height * 0.25;
        const heroContentBottom = scrollY + canvas.height * 0.75;
        const heroContentLeft = canvas.width * 0.2;
        const heroContentRight = canvas.width * 0.8;
        
        // Check if avatar is within hero content area
        return (
          absoluteY >= heroContentTop &&
          absoluteY <= heroContentBottom &&
          this.x >= heroContentLeft &&
          this.x <= heroContentRight &&
          scrollY < heroHeight * 0.8
        );
      }

      update() {
        this.animationFrame += this.animationSpeed;
        
        // Different movement patterns for different activities
        if (this.type === 0 || this.type === 10) { // Running or Walking
          this.x += this.speed * this.direction;
          if (this.x > canvas.width + 50) this.x = -50;
          if (this.x < -50) this.x = canvas.width + 50;
        } else if (this.type === 1 || this.type === 12) { // Chilling or Sleeping
          this.floatOffset += this.floatSpeed;
          this.x += Math.sin(this.floatOffset) * 0.5;
          if (this.x > canvas.width) this.x = 0;
          if (this.x < 0) this.x = canvas.width;
        } else if (this.type === 2 || this.type === 4 || this.type === 8) { // Working, Debugging, GitPush
          this.workPhase += 0.05;
          this.x += Math.cos(this.workPhase) * 0.3;
        } else if (this.type === 5 || this.type === 14 || this.type === 16) { // Stretching, Celebrating, Exercising
          // Stationary but animated
          this.floatOffset += this.floatSpeed;
        } else { // Coffee, Reading, Meeting, Learning, Eating, Yawning, Thinking
          // Slow drift
          this.x += Math.sin(this.animationFrame * 0.1) * 0.2;
          if (this.x > canvas.width + 100) this.x = -100;
          if (this.x < -100) this.x = canvas.width + 100;
        }
      }

      drawRunning() {
        const legAngle = Math.sin(this.animationFrame) * 0.5;
        const armAngle = Math.sin(this.animationFrame + Math.PI) * 0.3;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.direction === -1) ctx.scale(-1, 1);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.5, this.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        // Body - BOLD STICK
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35; // Much thicker
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size);
        ctx.lineTo(0, this.size * 0.5);
        ctx.stroke();
        
        // Arms (running motion) - BOLD
        ctx.lineWidth = this.size * 0.3;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.8 * Math.cos(armAngle), this.size * Math.sin(armAngle));
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.8 * Math.cos(armAngle), -this.size * Math.sin(armAngle));
        ctx.stroke();
        
        // Legs (running motion) - BOLD
        ctx.lineWidth = this.size * 0.35;
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.5);
        ctx.lineTo(this.size * 0.6 * Math.sin(legAngle), this.size * 1.5);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.5);
        ctx.lineTo(-this.size * 0.6 * Math.sin(legAngle), this.size * 1.5);
        ctx.stroke();
        
        ctx.restore();
      }

      drawChilling() {
        const bobbing = Math.sin(this.floatOffset) * 2;
        
        ctx.save();
        ctx.translate(this.x, this.y + bobbing);
        
        // Beach Chaise (lounge chair) - horizontal lounger
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.6;
        
        // Main lounge platform (horizontal)
        ctx.beginPath();
        ctx.moveTo(-this.size * 1.3, 0);
        ctx.lineTo(this.size * 1.3, 0);
        ctx.stroke();
        
        // Slightly raised head section
        ctx.beginPath();
        ctx.moveTo(-this.size * 1.3, 0);
        ctx.lineTo(-this.size * 1.1, -this.size * 0.3);
        ctx.lineTo(-this.size * 0.4, -this.size * 0.3);
        ctx.stroke();
        
        // Lounge legs/supports
        ctx.beginPath();
        ctx.moveTo(-this.size * 1.0, 0);
        ctx.lineTo(-this.size * 1.0, this.size * 0.4);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.size * 1.0, 0);
        ctx.lineTo(this.size * 1.0, this.size * 0.4);
        ctx.stroke();
        
        ctx.globalAlpha = 1;
        
        // Avatar lying FLAT on back (horizontal, relaxed)
        // Head (resting on raised section)
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(-this.size * 0.8, -this.size * 0.4, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body (horizontal line - lying flat)
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.4, -this.size * 0.1);  // Start from shoulders
        ctx.lineTo(this.size * 0.6, -this.size * 0.1);    // Horizontal to hips
        ctx.stroke();
        
        // Arms (one behind head, one resting on side)
        ctx.lineWidth = this.size * 0.28;
        
        // Left arm (behind head - relaxed)
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.4, -this.size * 0.1);
        ctx.lineTo(-this.size * 0.8, -this.size * 0.6);
        ctx.lineTo(-this.size * 1.1, -this.size * 0.5);
        ctx.stroke();
        
        // Right arm (resting on stomach/side)
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.1);
        ctx.lineTo(0.3 * this.size, 0.15 * this.size);
        ctx.stroke();
        
        // Legs (extended horizontally on lounge)
        ctx.lineWidth = this.size * 0.32;
        
        // Left leg
        ctx.beginPath();
        ctx.moveTo(this.size * 0.6, -this.size * 0.1);
        ctx.lineTo(this.size * 1.2, -this.size * 0.15);
        ctx.stroke();
        
        // Right leg (slightly apart)
        ctx.beginPath();
        ctx.moveTo(this.size * 0.6, -this.size * 0.1);
        ctx.lineTo(this.size * 1.2, 0.05 * this.size);
        ctx.stroke();
        
        // Sunglasses (relaxing in style)
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-this.size * 0.9, -this.size * 0.4, this.size * 0.12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-this.size * 0.7, -this.size * 0.4, this.size * 0.12, 0, Math.PI * 2);
        ctx.stroke();
        // Bridge between lenses
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.78, -this.size * 0.4);
        ctx.lineTo(-this.size * 0.82, -this.size * 0.4);
        ctx.stroke();
        
        ctx.restore();
      }

      drawWorking() {
        const typing = Math.sin(this.workPhase * 3) * 3;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head (focused forward)
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.5, this.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        // Body - BOLD STICK
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35; // Much thicker
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size);
        ctx.lineTo(0, this.size * 0.4);
        ctx.stroke();
        
        // Arms (typing motion) - BOLD
        ctx.lineWidth = this.size * 0.3;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.7 + typing, this.size * 0.3);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.7 - typing, this.size * 0.3);
        ctx.stroke();
        
        // Laptop - more visible
        ctx.lineWidth = 4;
        // Laptop base (keyboard)
        ctx.beginPath();
        ctx.moveTo(-this.size, this.size * 0.6);
        ctx.lineTo(this.size, this.size * 0.6);
        ctx.stroke();
        
        // Laptop screen
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.6);
        ctx.lineTo(0, -this.size * 0.2);
        ctx.stroke();
        
        // Screen rectangle
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(-this.size * 0.6, -this.size * 0.2, this.size * 1.2, this.size * 0.8);
        
        // Screen glow/content
        ctx.fillStyle = goldColor;
        ctx.globalAlpha = 0.3;
        ctx.fillRect(-this.size * 0.5, -this.size * 0.1, this.size, this.size * 0.6);
        ctx.globalAlpha = 1;
        
        ctx.restore();
      }

      // NEW AVATAR TYPES - Developer's Life Activities

      drawCoffeeDrinking() {
        this.stateTimer++;
        const drinking = Math.sin(this.stateTimer * 0.05) > 0.5;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.3);
        ctx.stroke();
        
        // Arms
        ctx.lineWidth = this.size * 0.28;
        
        // Right arm (holding coffee)
        const armHeight = drinking ? -this.size * 0.9 : -this.size * 0.3;
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.6, armHeight);
        ctx.stroke();
        
        // Coffee cup
        ctx.lineWidth = 2;
        ctx.strokeRect(this.size * 0.5, armHeight - this.size * 0.2, this.size * 0.3, this.size * 0.25);
        
        // Steam particles
        if (this.particleTimer++ % 10 === 0) {
          for (let i = 0; i < 2; i++) {
            ctx.globalAlpha = 0.4;
            ctx.fillStyle = goldColor;
            ctx.beginPath();
            ctx.arc(
              this.size * 0.65 + Math.random() * 10 - 5,
              armHeight - this.size * 0.3 - Math.random() * 20,
              2,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        
        // Left arm
        ctx.lineWidth = this.size * 0.28;
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.5, 0);
        ctx.stroke();
        
        // Legs
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(this.size * 0.4, this.size * 0.9);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(-this.size * 0.4, this.size * 0.9);
        ctx.stroke();
        
        ctx.restore();
      }

      drawDebugging() {
        this.stateTimer++;
        const frustrated = Math.sin(this.stateTimer * 0.1) > 0;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head (tilted when frustrated)
        const headTilt = frustrated ? 0.2 : 0;
        ctx.save();
        ctx.rotate(headTilt);
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.2);
        ctx.stroke();
        
        // Arms (scratching head or typing)
        ctx.lineWidth = this.size * 0.28;
        
        if (frustrated) {
          // Scratching head
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(this.size * 0.3, -this.size * 1.0);
          ctx.stroke();
        } else {
          // Typing
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(this.size * 0.6, this.size * 0.2);
          ctx.stroke();
        }
        
        // Bug symbols
        if (frustrated && this.stateTimer % 30 < 15) {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.6;
          // Bug antenna
          ctx.beginPath();
          ctx.arc(this.size * 0.8, -this.size * 0.8, this.size * 0.15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        
        // Laptop
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.8, this.size * 0.5);
        ctx.lineTo(this.size * 0.8, this.size * 0.5);
        ctx.stroke();
        
        ctx.restore();
      }

      drawStretching() {
        this.animationFrame += this.animationSpeed;
        const stretch = Math.sin(this.animationFrame) * 0.5;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2 - Math.abs(stretch) * this.size * 0.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body (slightly elongated when stretching)
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.3);
        ctx.stroke();
        
        // Arms (raised up)
        ctx.lineWidth = this.size * 0.28;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.4 + stretch * this.size, -this.size * 1.3);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.4 - stretch * this.size, -this.size * 1.3);
        ctx.stroke();
        
        // Legs
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(this.size * 0.3, this.size * 0.9);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(-this.size * 0.3, this.size * 0.9);
        ctx.stroke();
        
        ctx.restore();
      }

      drawReading() {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head (looking down)
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.0, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body (slightly hunched)
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.7);
        ctx.lineTo(0, this.size * 0.3);
        ctx.stroke();
        
        // Arms (holding book)
        ctx.lineWidth = this.size * 0.28;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.3);
        ctx.lineTo(this.size * 0.5, this.size * 0.2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.3);
        ctx.lineTo(-this.size * 0.5, this.size * 0.2);
        ctx.stroke();
        
        // Book
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 3;
        ctx.strokeRect(-this.size * 0.4, this.size * 0.1, this.size * 0.8, this.size * 0.4);
        // Book pages
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.1);
        ctx.lineTo(0, this.size * 0.5);
        ctx.stroke();
        
        // Legs (sitting)
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(this.size * 0.6, this.size * 0.8);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(-this.size * 0.6, this.size * 0.8);
        ctx.stroke();
        
        ctx.restore();
      }

      drawMeeting() {
        this.stateTimer++;
        const talking = Math.sin(this.stateTimer * 0.08) > 0;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Speech indicator
        if (talking) {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.5;
          ctx.beginPath();
          ctx.arc(this.size * 0.7, -this.size * 1.3, this.size * 0.15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(this.size * 0.9, -this.size * 1.4, this.size * 0.1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.2);
        ctx.stroke();
        
        // Arms (gesturing)
        ctx.lineWidth = this.size * 0.28;
        const armAngle = talking ? -this.size * 0.3 : this.size * 0.1;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.6, armAngle);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.5, 0);
        ctx.stroke();
        
        // Legs (sitting)
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(this.size * 0.6, this.size * 0.7);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(-this.size * 0.6, this.size * 0.7);
        ctx.stroke();
        
        ctx.restore();
      }

      drawGitPush() {
        this.stateTimer++;
        const pushing = this.stateTimer % 100 < 50;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.2);
        ctx.stroke();
        
        // Rocket/Upload arrow when pushing
        if (!pushing && this.stateTimer % 100 > 50) {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.7;
          const rocketY = -this.size * 1.5 - (this.stateTimer % 50) * 0.5;
          // Rocket
          ctx.beginPath();
          ctx.moveTo(0, rocketY);
          ctx.lineTo(-this.size * 0.2, rocketY + this.size * 0.4);
          ctx.lineTo(this.size * 0.2, rocketY + this.size * 0.4);
          ctx.closePath();
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        
        // Arms (typing fast when pushing)
        ctx.lineWidth = this.size * 0.28;
        const typing = pushing ? Math.sin(this.stateTimer * 0.3) * this.size * 0.2 : 0;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.7 + typing, this.size * 0.2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.7 - typing, this.size * 0.2);
        ctx.stroke();
        
        // Laptop
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-this.size, this.size * 0.5);
        ctx.lineTo(this.size, this.size * 0.5);
        ctx.stroke();
        
        ctx.restore();
      }

      drawLearning() {
        this.stateTimer++;
        const thinking = this.stateTimer % 60 > 30;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Lightbulb when understanding
        if (thinking) {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.6;
          ctx.beginPath();
          ctx.arc(0, -this.size * 1.8, this.size * 0.25, 0, Math.PI * 2);
          ctx.stroke();
          // Lightbulb rays
          for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * this.size * 0.3, -this.size * 1.8 + Math.sin(angle) * this.size * 0.3);
            ctx.lineTo(Math.cos(angle) * this.size * 0.5, -this.size * 1.8 + Math.sin(angle) * this.size * 0.5);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.2);
        ctx.stroke();
        
        // Arms
        ctx.lineWidth = this.size * 0.28;
        
        // Hand on chin when thinking
        if (thinking) {
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(this.size * 0.3, -this.size * 0.9);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(this.size * 0.6, this.size * 0.1);
          ctx.stroke();
        }
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.6, this.size * 0.1);
        ctx.stroke();
        
        // Book/Laptop
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 3;
        ctx.strokeRect(-this.size * 0.5, this.size * 0.1, this.size, this.size * 0.4);
        
        ctx.restore();
      }

      drawWalking() {
        this.animationFrame += this.animationSpeed;
        const legSwing = Math.sin(this.animationFrame) * 0.4;
        const armSwing = Math.cos(this.animationFrame) * 0.3;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.3);
        ctx.stroke();
        
        // Arms (swinging)
        ctx.lineWidth = this.size * 0.28;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.4, this.size * 0.3 + armSwing * this.size);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.4, this.size * 0.3 - armSwing * this.size);
        ctx.stroke();
        
        // Legs (walking)
        ctx.lineWidth = this.size * 0.32;
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(this.size * 0.4 + legSwing * this.size, this.size * 0.9);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(-this.size * 0.4 - legSwing * this.size, this.size * 0.9);
        ctx.stroke();
        
        ctx.restore();
      }

      drawEating() {
        this.stateTimer++;
        const eating = this.stateTimer % 40 < 20;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.2);
        ctx.stroke();
        
        // Arms
        ctx.lineWidth = this.size * 0.28;
        
        // Right arm (holding food to mouth)
        const foodY = eating ? -this.size * 0.9 : -this.size * 0.2;
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.5, foodY);
        ctx.stroke();
        
        // Food item
        ctx.fillStyle = goldColor;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(this.size * 0.4, foodY - this.size * 0.1, this.size * 0.3, this.size * 0.15);
        ctx.globalAlpha = 1;
        
        // Left arm
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.5, 0);
        ctx.stroke();
        
        // Legs (sitting)
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(this.size * 0.6, this.size * 0.7);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(-this.size * 0.6, this.size * 0.7);
        ctx.stroke();
        
        ctx.restore();
      }

      drawSleeping() {
        this.stateTimer++;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head (lying down)
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(-this.size * 0.6, 0, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body (horizontal)
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.2, 0);
        ctx.lineTo(this.size * 0.6, 0);
        ctx.stroke();
        
        // Arms (relaxed)
        ctx.lineWidth = this.size * 0.28;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, this.size * 0.4);
        ctx.stroke();
        
        // Legs (extended)
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(this.size * 0.6, 0);
        ctx.lineTo(this.size * 1.0, this.size * 0.1);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.size * 0.6, 0);
        ctx.lineTo(this.size * 1.0, -this.size * 0.1);
        ctx.stroke();
        
        // Z's floating up
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6 - (this.stateTimer % 60) / 100;
        const zHeight = -this.size * 0.5 - (this.stateTimer % 60) * 0.5;
        ctx.strokeText('Z', this.size * 0.2, zHeight);
        ctx.globalAlpha = 1;
        
        ctx.restore();
      }

      drawYawning() {
        this.stateTimer++;
        const yawning = this.stateTimer % 80 < 40;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Yawn indicator (open mouth)
        if (yawning) {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.6;
          ctx.beginPath();
          ctx.arc(0, -this.size * 1.1, this.size * 0.15, 0, Math.PI, false);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.2);
        ctx.stroke();
        
        // Arms (stretching when yawning)
        ctx.lineWidth = this.size * 0.28;
        
        if (yawning) {
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(this.size * 0.5, -this.size * 1.0);
          ctx.stroke();
          
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(-this.size * 0.5, -this.size * 1.0);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(this.size * 0.5, 0);
          ctx.stroke();
          
          ctx.beginPath();
          ctx.moveTo(0, -this.size * 0.5);
          ctx.lineTo(-this.size * 0.5, 0);
          ctx.stroke();
        }
        
        // Legs
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(this.size * 0.4, this.size * 0.8);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(-this.size * 0.4, this.size * 0.8);
        ctx.stroke();
        
        ctx.restore();
      }

      drawCelebrating() {
        this.animationFrame += this.animationSpeed;
        const jump = Math.abs(Math.sin(this.animationFrame)) * this.size * 0.5;
        
        ctx.save();
        ctx.translate(this.x, this.y - jump);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.3);
        ctx.stroke();
        
        // Arms (raised in victory)
        ctx.lineWidth = this.size * 0.28;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.5, -this.size * 1.3);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.5, -this.size * 1.3);
        ctx.stroke();
        
        // Confetti
        ctx.globalAlpha = 0.6;
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = goldColor;
          ctx.fillRect(
            Math.random() * this.size - this.size * 0.5,
            -this.size * 1.5 + Math.random() * this.size,
            3,
            3
          );
        }
        ctx.globalAlpha = 1;
        
        // Legs
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(this.size * 0.3, this.size * 0.8);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(-this.size * 0.3, this.size * 0.8);
        ctx.stroke();
        
        ctx.restore();
      }

      drawThinking() {
        this.stateTimer++;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head (slightly tilted)
        ctx.save();
        ctx.rotate(0.1);
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Question marks floating
        if (this.stateTimer % 60 < 30) {
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.5;
          ctx.font = `${this.size * 0.5}px Arial`;
          ctx.strokeText('?', this.size * 0.5, -this.size * 1.5);
          ctx.globalAlpha = 1;
        }
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.2);
        ctx.stroke();
        
        // Arms (hand on chin)
        ctx.lineWidth = this.size * 0.28;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.3, -this.size * 0.9);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.5, 0);
        ctx.stroke();
        
        // Legs (sitting)
        ctx.lineWidth = this.size * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(this.size * 0.6, this.size * 0.7);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.2);
        ctx.lineTo(-this.size * 0.6, this.size * 0.7);
        ctx.stroke();
        
        ctx.restore();
      }

      drawExercising() {
        this.animationFrame += this.animationSpeed;
        const exercise = Math.sin(this.animationFrame);
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Head
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(0, -this.size * 1.2, this.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.strokeStyle = goldColor;
        ctx.lineWidth = this.size * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.8);
        ctx.lineTo(0, this.size * 0.3);
        ctx.stroke();
        
        // Arms (alternating up/down like jumping jacks)
        ctx.lineWidth = this.size * 0.28;
        
        const armHeight = exercise > 0 ? -this.size * 1.0 : this.size * 0.2;
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(this.size * 0.6, armHeight);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.5);
        ctx.lineTo(-this.size * 0.6, armHeight);
        ctx.stroke();
        
        // Legs (slight squat motion)
        ctx.lineWidth = this.size * 0.32;
        const legSpread = Math.abs(exercise) * this.size * 0.3;
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(this.size * 0.4 + legSpread, this.size * 0.9);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(-this.size * 0.4 - legSpread, this.size * 0.9);
        ctx.stroke();
        
        ctx.restore();
      }

      draw() {
        // Don't draw if avatar is in hero content area
        if (this.isInHeroArea()) {
          return;
        }
        
        // Developer's Life Activities - 15 types!
        switch(this.type) {
          case 0: this.drawRunning(); break;
          case 1: this.drawChilling(); break;
          case 2: this.drawWorking(); break;
          case 3: this.drawCoffeeDrinking(); break;
          case 4: this.drawDebugging(); break;
          case 5: this.drawStretching(); break;
          case 6: this.drawReading(); break;
          case 7: this.drawMeeting(); break;
          case 8: this.drawGitPush(); break;
          case 9: this.drawLearning(); break;
          case 10: this.drawWalking(); break;
          case 11: this.drawEating(); break;
          case 12: this.drawSleeping(); break;
          case 13: this.drawYawning(); break;
          case 14: this.drawCelebrating(); break;
          // Bonus types
          case 15: this.drawThinking(); break;
          case 16: this.drawExercising(); break;
          default: this.drawWorking();
        }
      }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Initialize avatars - Developer's Life World!
    // Create diverse activities: 60 total avatars (4 of each type across 15 activities)
    const activityTypes = 15;
    const avatarsPerType = 4;
    
    for (let i = 0; i < activityTypes * avatarsPerType; i++) {
      const avatar = new Avatar();
      // Make avatars much smaller - half the previous size
      avatar.size = 7.5 + Math.random() * 5; // Half size: 7.5-12.5
      // Evenly distribute all activity types
      avatar.type = i % activityTypes;
      avatars.push(avatar);
    }

    function connectParticles() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 100) {
            ctx.strokeStyle = `rgba(147, 51, 234, ${1 - distance / 100})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((particle) => {
        particle.update();
        particle.draw();
      });
      connectParticles();
      
      // Draw avatars
      avatars.forEach((avatar) => {
        avatar.update();
        avatar.draw();
      });
      
      requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="App">
      <canvas ref={canvasRef} className="animated-background"></canvas>
      
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-brand">Mithun Sanjith</div>
        <button 
          className="mobile-menu-toggle" 
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#projects" onClick={() => setMenuOpen(false)}>Projects</a>
          <a href="#skills" onClick={() => setMenuOpen(false)}>Skills</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Hi, I'm <span className="gradient-text">Mithun Sanjith</span>
          </h1>
          <p className="hero-subtitle">Full Stack Developer & Artificial Intelligence Engineer</p>
          <p className="hero-description">
            Building intelligent web applications with cutting-edge AI and modern full-stack technologies
          </p>
          <div className="hero-buttons">
            <a href="#projects" className="btn btn-primary">View My Work</a>
            <a href="#contact" className="btn btn-secondary">Get In Touch</a>
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="projects-section">
        <div className="container">
          <h2 className="section-title">Featured Projects</h2>
          <p className="section-subtitle">Some of my recent work and creations</p>
          
          <div className="projects-grid">
            {/* Project 1 */}
            <div className="project-card">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              
              <div className="project-icon">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                  <rect x="10" y="15" width="40" height="30" rx="2" stroke="var(--border)" strokeWidth="2.5" fill="none"/>
                  <line x1="10" y1="22" x2="50" y2="22" stroke="var(--border)" strokeWidth="2.5"/>
                  <circle cx="15" cy="18.5" r="1.5" fill="var(--border)"/>
                  <circle cx="20" cy="18.5" r="1.5" fill="var(--border)"/>
                  <circle cx="25" cy="18.5" r="1.5" fill="var(--border)"/>
                  <line x1="18" y1="30" x2="42" y2="30" stroke="var(--border)" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="18" y1="36" x2="38" y2="36" stroke="var(--border)" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              
              <h3>E-Commerce Platform</h3>
              <p className="project-description">
                A full-stack e-commerce solution with real-time inventory management, secure payment integration, and responsive design.
              </p>
              
              <div className="project-tech">
                <span className="tech-tag">React</span>
                <span className="tech-tag">Node.js</span>
                <span className="tech-tag">MongoDB</span>
                <span className="tech-tag">Stripe</span>
              </div>
              
              <div className="project-links">
                <a href="#" className="project-link">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 0C4.477 0 0 4.477 0 10c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0110 4.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C17.137 18.165 20 14.418 20 10c0-5.523-4.477-10-10-10z" fill="var(--border)"/>
                  </svg>
                  GitHub
                </a>
                <a href="#" className="project-link">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0zm4.5 10.5h-4v4h-1v-4h-4v-1h4v-4h1v4h4v1z" fill="var(--border)"/>
                    <path d="M14 6l-4 4-4-4" stroke="var(--border)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                  Live Demo
                </a>
              </div>
            </div>

            {/* Project 2 */}
            <div className="project-card">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              
              <div className="project-icon">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                  <path d="M30 10L15 20V40L30 50L45 40V20L30 10Z" stroke="var(--border)" strokeWidth="2.5" fill="none"/>
                  <path d="M30 10V30M30 30L15 20M30 30L45 20M30 30V50M15 40L30 50M45 40L30 50" stroke="var(--border)" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="30" cy="30" r="3" fill="var(--border)"/>
                </svg>
              </div>
              
              <h3>AI Task Manager</h3>
              <p className="project-description">
                Smart task management app with AI-powered priority suggestions, natural language processing, and team collaboration features.
              </p>
              
              <div className="project-tech">
                <span className="tech-tag">Next.js</span>
                <span className="tech-tag">OpenAI</span>
                <span className="tech-tag">PostgreSQL</span>
                <span className="tech-tag">Tailwind</span>
              </div>
              
              <div className="project-links">
                <a href="#" className="project-link">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 0C4.477 0 0 4.477 0 10c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0110 4.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C17.137 18.165 20 14.418 20 10c0-5.523-4.477-10-10-10z" fill="var(--border)"/>
                  </svg>
                  GitHub
                </a>
                <a href="#" className="project-link">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0zm4.5 10.5h-4v4h-1v-4h-4v-1h4v-4h1v4h4v1z" fill="var(--border)"/>
                    <path d="M14 6l-4 4-4-4" stroke="var(--border)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                  Live Demo
                </a>
              </div>
            </div>

            {/* Project 3 */}
            <div className="project-card">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              
              <div className="project-icon">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                  <rect x="12" y="12" width="36" height="36" rx="3" stroke="var(--border)" strokeWidth="2.5" fill="none"/>
                  <path d="M20 30h20M30 20v20" stroke="var(--border)" strokeWidth="2.5" strokeLinecap="round"/>
                  <circle cx="22" cy="22" r="2" fill="var(--border)"/>
                  <circle cx="38" cy="22" r="2" fill="var(--border)"/>
                  <circle cx="22" cy="38" r="2" fill="var(--border)"/>
                  <circle cx="38" cy="38" r="2" fill="var(--border)"/>
                  <path d="M24 26l12 8M36 26l-12 8" stroke="var(--border)" strokeWidth="2" opacity="0.6"/>
                </svg>
              </div>
              
              <h3>Real-Time Chat App</h3>
              <p className="project-description">
                Modern chat application with real-time messaging, file sharing, video calls, and end-to-end encryption for secure communication.
              </p>
              
              <div className="project-tech">
                <span className="tech-tag">React</span>
                <span className="tech-tag">Socket.io</span>
                <span className="tech-tag">WebRTC</span>
                <span className="tech-tag">Redis</span>
              </div>
              
              <div className="project-links">
                <a href="#" className="project-link">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 0C4.477 0 0 4.477 0 10c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0110 4.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C17.137 18.165 20 14.418 20 10c0-5.523-4.477-10-10-10z" fill="var(--border)"/>
                  </svg>
                  GitHub
                </a>
                <a href="#" className="project-link">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0zm4.5 10.5h-4v4h-1v-4h-4v-1h4v-4h1v4h4v1z" fill="var(--border)"/>
                    <path d="M14 6l-4 4-4-4" stroke="var(--border)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                  Live Demo
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="skills-section">
        <div className="container">
          <h2 className="section-title">Skills & Technologies</h2>
          <p className="section-subtitle">Tools and technologies I work with daily</p>
          
          <div className="skills-grid">
            <div className="skill-category">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              <div className="skill-icon">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="3" fill="var(--border)"/>
                  <ellipse cx="24" cy="24" rx="18" ry="8" stroke="var(--border)" strokeWidth="2" fill="none"/>
                  <ellipse cx="24" cy="24" rx="18" ry="8" stroke="var(--border)" strokeWidth="2" fill="none" transform="rotate(60 24 24)"/>
                  <ellipse cx="24" cy="24" rx="18" ry="8" stroke="var(--border)" strokeWidth="2" fill="none" transform="rotate(120 24 24)"/>
                </svg>
              </div>
              <h3>Frontend Development</h3>
              <p className="skill-description">Creating responsive and interactive user interfaces</p>
              <div className="skill-items">
                <div className="skill-item-wrapper">
                  <span className="skill-item">React</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '95%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">JavaScript</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '90%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">TypeScript</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '85%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Next.js</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '88%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">HTML5 & CSS3</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '95%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Tailwind CSS</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '92%'}}></div>
                  </div>
                </div>
              </div>
            </div>
          
            <div className="skill-category">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              <div className="skill-icon">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <rect x="14" y="8" width="20" height="32" stroke="var(--border)" strokeWidth="2" fill="none"/>
                  <circle cx="24" cy="18" r="4" fill="var(--border)"/>
                  <rect x="18" y="26" width="12" height="3" fill="var(--border)"/>
                  <rect x="18" y="32" width="12" height="3" fill="var(--border)"/>
                </svg>
              </div>
              <h3>Backend Development</h3>
              <p className="skill-description">Building robust and scalable server-side applications</p>
              <div className="skill-items">
                <div className="skill-item-wrapper">
                  <span className="skill-item">Python</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '90%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">FastAPI</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '88%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Java</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '85%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Flask</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '82%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">RESTful APIs</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '90%'}}></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="skill-category">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              <div className="skill-icon">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="16" stroke="var(--border)" strokeWidth="2" fill="none"/>
                  <circle cx="24" cy="24" r="4" fill="var(--border)"/>
                  <path d="M24 8 L24 16" stroke="var(--border)" strokeWidth="2"/>
                  <path d="M24 32 L24 40" stroke="var(--border)" strokeWidth="2"/>
                  <path d="M8 24 L16 24" stroke="var(--border)" strokeWidth="2"/>
                  <path d="M32 24 L40 24" stroke="var(--border)" strokeWidth="2"/>
                  <circle cx="35" cy="13" r="2" fill="var(--border)"/>
                  <circle cx="13" cy="35" r="2" fill="var(--border)"/>
                  <circle cx="35" cy="35" r="2" fill="var(--border)"/>
                  <circle cx="13" cy="13" r="2" fill="var(--border)"/>
                </svg>
              </div>
              <h3>AI & Machine Learning</h3>
              <p className="skill-description">Building intelligent systems and ML models</p>
              <div className="skill-items">
                <div className="skill-item-wrapper">
                  <span className="skill-item">TensorFlow</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '88%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">PyTorch</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '85%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Scikit-learn</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '90%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">OpenAI API</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '87%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">NLP</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '83%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Computer Vision</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '80%'}}></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="skill-category">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              <div className="skill-icon">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <ellipse cx="24" cy="14" rx="14" ry="6" stroke="var(--border)" strokeWidth="2" fill="none"/>
                  <path d="M10 14 L10 34 C10 37.5 16 40 24 40 C32 40 38 37.5 38 34 L38 14" stroke="var(--border)" strokeWidth="2" fill="none"/>
                  <ellipse cx="24" cy="24" rx="14" ry="6" stroke="var(--border)" strokeWidth="2" fill="none"/>
                  <ellipse cx="24" cy="34" rx="14" ry="6" stroke="var(--border)" strokeWidth="2" fill="none"/>
                </svg>
              </div>
              <h3>Database & Cloud</h3>
              <p className="skill-description">Managing data and cloud infrastructure</p>
              <div className="skill-items">
                <div className="skill-item-wrapper">
                  <span className="skill-item">MongoDB</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '90%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">PostgreSQL</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '85%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">MySQL</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '83%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">AWS</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '80%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Firebase</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '88%'}}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="skill-category">
              <div className="corner top left"></div>
              <div className="corner top right"></div>
              <div className="corner bottom left"></div>
              <div className="corner bottom right"></div>
              <div className="skill-icon">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <path d="M32 10 L38 16 L20 34 L10 32 L12 22 L30 4 L36 10" stroke="var(--border)" strokeWidth="2" fill="none"/>
                  <circle cx="33" cy="13" r="2" fill="var(--border)"/>
                  <rect x="8" y="36" width="32" height="4" stroke="var(--border)" strokeWidth="2" fill="none"/>
                </svg>
              </div>
              <h3>Tools & DevOps</h3>
              <p className="skill-description">Development tools and deployment workflows</p>
              <div className="skill-items">
                <div className="skill-item-wrapper">
                  <span className="skill-item">Git & GitHub</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '95%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">Docker</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '85%'}}></div>
                  </div>
                </div>
                <div className="skill-item-wrapper">
                  <span className="skill-item">VS Code</span>
                  <div className="skill-bar">
                    <div className="skill-progress" style={{width: '95%'}}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="additional-skills">
            <h3>Additional Expertise</h3>
            <div className="expertise-tags">
              <span className="expertise-tag">Deep Learning</span>
              <span className="expertise-tag">Neural Networks</span>
              <span className="expertise-tag">Data Science</span>
              <span className="expertise-tag">MLOps</span>
              <span className="expertise-tag">Model Deployment</span>
              <span className="expertise-tag">LangChain</span>
              <span className="expertise-tag">RAG Systems</span>
              <span className="expertise-tag">AI Integration</span>
              <span className="expertise-tag">API Development</span>
              <span className="expertise-tag">Microservices</span>
              <span className="expertise-tag">CI/CD</span>
              <span className="expertise-tag">Agile/Scrum</span>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section">
        <div className="container">
          <h2 className="section-title">Get In Touch</h2>
          <p className="section-subtitle">Let's create something amazing together</p>
          <p className="contact-description">
            I'm always open to discussing new projects, creative ideas, or opportunities to be part of your visions. 
            Whether you have a question or just want to say hi, I'll try my best to get back to you!
          </p>
          
          <div className="contact-container">
            <div className="contact-info">
              <div className="info-card">
                <div className="info-icon">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <rect x="8" y="14" width="32" height="22" stroke="var(--border)" strokeWidth="2" fill="none"/>
                    <path d="M8 14 L24 26 L40 14" stroke="var(--border)" strokeWidth="2"/>
                  </svg>
                </div>
                <h3>Email Me</h3>
                <p>mithunsanjith5@gmail.com</p>
                <a href="mailto:mithunsanjith5@gmail.com" className="info-link">Send a message →</a>
              </div>
              
              <div className="info-card">
                <div className="info-icon">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <path d="M14 8 C12 8 10 10 10 12 L10 36 C10 38 12 40 14 40 L34 40 C36 40 38 38 38 36 L38 12 C38 10 36 8 34 8 Z" stroke="var(--border)" strokeWidth="2" fill="none"/>
                    <rect x="16" y="12" width="16" height="20" stroke="var(--border)" strokeWidth="2" fill="none"/>
                    <rect x="20" y="34" width="8" height="2" fill="var(--border)"/>
                  </svg>
                </div>
                <h3>Call Me</h3>
                <p>+91 7845651055</p>
                <a href="tel:+15551234567" className="info-link">Give me a call →</a>
              </div>
              
              <div className="info-card">
                <div className="info-icon">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <path d="M24 40 C24 40 38 28 38 18 C38 10 32 6 24 6 C16 6 10 10 10 18 C10 28 24 40 24 40 Z" stroke="var(--border)" strokeWidth="2" fill="none"/>
                    <circle cx="24" cy="18" r="5" fill="var(--border)"/>
                  </svg>
                </div>
                <h3>Location</h3>
                <p>Bengaluru, Karnataka, India .</p>
                <p className="info-subtext">Available for remote work</p>
              </div>
            </div>

            <div className="contact-form-wrapper">
              <form className="contact-form">
                <div className="form-group">
                  <label htmlFor="name">Your Name</label>
                  <input type="text" id="name" name="name" placeholder="" required />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email">Your Email</label>
                  <input type="email" id="email" name="email" placeholder="" required />
                </div>
                
                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <input type="text" id="subject" name="subject" placeholder="" required />
                </div>
                
                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" name="message" rows="5" placeholder="" required></textarea>
                </div>
                
                <button type="submit" className="btn btn-primary submit-btn">
                  Send Message
                </button>
              </form>
            </div>
          </div>

          <div className="social-section">
            <h3>Connect With Me</h3>
            <div className="social-links">
              <a href="https://github.com/mithunsanjith5" target="_blank" rel="noopener noreferrer" className="social-link">
                <div className="social-icon">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                    <path d="M20 4C11.163 4 4 11.163 4 20c0 7.067 4.584 13.067 10.942 15.183.8.15 1.092-.346 1.092-.771 0-.383-.017-1.65-.025-2.992-4.45.967-5.392-1.892-5.392-1.892-.729-1.85-1.779-2.342-1.779-2.342-1.454-.992.109-.971.109-.971 1.608.113 2.454 1.65 2.454 1.65 1.429 2.446 3.75 1.738 4.663 1.329.146-1.033.559-1.738 1.017-2.137-3.55-.404-7.284-1.775-7.284-7.9 0-1.746.625-3.175 1.65-4.292-.167-.4-.717-2.033.154-4.237 0 0 1.346-.43 4.408 1.642a15.35 15.35 0 014.017-.542c1.363.008 2.737.183 4.017.542 3.063-2.071 4.404-1.642 4.404-1.642.875 2.204.325 3.837.158 4.237 1.029 1.117 1.65 2.546 1.65 4.292 0 6.142-3.742 7.492-7.304 7.888.575.496 1.088 1.471 1.088 2.963 0 2.142-.021 3.867-.021 4.392 0 .429.288.929 1.1.77C31.42 33.063 36 27.067 36 20c0-8.837-7.163-16-16-16z" fill="var(--border)"/>
                  </svg>
                </div>
                <div className="social-info">
                  <h4>GitHub</h4>
                  <p>Check out my repositories</p>
                </div>
              </a>
              
              <a href="https://www.linkedin.com/in/mithun-sanjith-0a52a0271" target="_blank" rel="noopener noreferrer" className="social-link">
                <div className="social-icon">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                    <rect x="4" y="4" width="32" height="32" rx="2" stroke="var(--border)" strokeWidth="2" fill="none"/>
                    <rect x="10" y="16" width="4" height="14" fill="var(--border)"/>
                    <circle cx="12" cy="11" r="2" fill="var(--border)"/>
                    <path d="M18 16 L18 18 C18 18 19 16 22 16 C25 16 27 18 27 21 L27 30 L23 30 L23 22 C23 20 22 19 21 19 C19.5 19 18 20 18 22 L18 30 L14 30 L14 16 Z" fill="var(--border)"/>
                  </svg>
                </div>
                <div className="social-info">
                  <h4>LinkedIn</h4>
                  <p>Let's connect professionally</p>
                </div>
              </a>
              
              <a href="https://wa.me/917845651055" target="_blank" rel="noopener noreferrer" className="social-link">
                <div className="social-icon">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                    <path d="M20 4C11.163 4 4 11.163 4 20c0 2.8.73 5.429 2.008 7.713L4.5 35.5l8.087-1.508C14.87 35.27 17.4 36 20 36c8.837 0 16-7.163 16-16S28.837 4 20 4z" stroke="var(--border)" strokeWidth="2" fill="none"/>
                    <path d="M15 13c.5-.5 1-1 1.5-1 .5 0 1 .5 1.5 1.5.5 1 1 2 1 2.5 0 .5-.5 1-1 1.5-.5.5-.5 1 0 2 .5 1 1.5 2 2.5 3s2 2 3 2.5c1 .5 1.5.5 2 0 .5-.5 1-1 1.5-1 .5 0 1.5.5 2.5 1 1 .5 1.5 1 1.5 1.5 0 .5-.5 1-1 1.5-.5.5-1.5 1-2.5 1-1 0-3-.5-5.5-2-2.5-1.5-4.5-3.5-6-6-1.5-2.5-2-4.5-2-5.5 0-1 .5-2 1-2.5z" fill="var(--border)"/>
                  </svg>
                </div>
                <div className="social-info">
                  <h4>WhatsApp</h4>
                  <p>+91 7845651055</p>
                </div>
              </a>
            </div>
          </div>

          <div className="availability-banner">
            <div className="status-indicator"></div>
            <p>Currently available for freelance work and exciting opportunities!</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2025 Mithun Sanjith. All rights reserved.</p>
      </footer>

      {/* Custom Cursor - Golden Arrow */}
      <div 
        className={`custom-cursor ${isClicking ? 'clicking' : ''} ${isHovering ? 'hovering' : ''}`}
        style={{
          left: `${cursorPos.x}px`,
          top: `${cursorPos.y}px`
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path 
            className="cursor-arrow"
            d="M3 3L10.07 19.97L12.58 12.58L19.97 10.07L3 3Z" 
            stroke="var(--border)" 
            strokeWidth="1.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default App;
