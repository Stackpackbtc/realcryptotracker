@import "tailwindcss";

@theme {
  --color-neon-blue: #00f2ff;
  --color-neon-purple: #bc13fe;
  --color-neon-green: #39ff14;
  --color-cyber-dark: #050505;
  --color-cyber-gray: #1a1a1a;
  
  --color-bg-primary: var(--bg-primary);
  --color-text-primary: var(--text-primary);
  --color-panel-bg: var(--panel-bg);
  --color-border-subtle: var(--border-subtle);

  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

:root.dark {
  --bg-primary: #050505;
  --text-primary: #ffffff;
  --panel-bg: rgba(255, 255, 255, 0.05);
  --border-subtle: rgba(255, 255, 255, 0.1);
}

:root.light {
  --bg-primary: #f8fafc;
  --text-primary: #0f172a;
  --panel-bg: rgba(255, 255, 255, 0.8);
  --border-subtle: rgba(0, 0, 0, 0.1);
}

@layer base {
  body {
    @apply bg-bg-primary text-text-primary font-sans overflow-x-hidden transition-colors duration-300;
    background-image: 
      radial-gradient(circle at 50% 0%, rgba(188, 19, 254, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 0% 100%, rgba(0, 242, 255, 0.05) 0%, transparent 50%);
    background-attachment: fixed;
  }
}

@layer components {
  .glass-panel {
    @apply bg-panel-bg backdrop-blur-xl border border-border-subtle rounded-2xl;
  }
  
  .neon-border-blue {
    @apply border-neon-blue/50 shadow-[0_0_15px_rgba(0,242,255,0.3)];
  }
  
  .neon-border-purple {
    @apply border-neon-purple/50 shadow-[0_0_15px_rgba(188,19,254,0.3)];
  }

  .neon-text-blue {
    @apply text-neon-blue drop-shadow-[0_0_8px_rgba(0,242,255,0.8)];
  }

  .neon-text-green {
    @apply text-neon-green drop-shadow-[0_0_8px_rgba(57,255,20,0.8)];
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  @apply bg-cyber-dark;
}

::-webkit-scrollbar-thumb {
  @apply bg-neon-blue/20 rounded-full hover:bg-neon-blue/40 transition-colors;
}

@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
  100% { transform: translateY(0px); }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

.grid-background {
  background-size: 40px 40px;
  background-image: linear-gradient(to right, rgba(255,255,255,0.02) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(255,255,255,0.02) 1px, transparent 1px);
}
