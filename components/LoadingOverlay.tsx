"use client";

import { useState, useEffect } from "react";

export default function LoadingOverlay() {
  const [show, setShow] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Prevent scrolling while loading
    document.body.style.overflow = "hidden";

    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 4500); // Start fade-out at 4.5s

    const unloadTimer = setTimeout(() => {
      setShow(false);
      document.body.style.overflow = ""; // Restore overflow
    }, 5000); // Unmount at 5s

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(unloadTimer);
      document.body.style.overflow = "";
    };
  }, []);

  if (!show) return null;

  return (
    <div className={`loading-overlay ${fadeOut ? "fade-out" : ""}`}>
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --loader-bg: #ffffff;
          --loader-bone: #1e293b;
          --loader-head-fill: #ffffff;
          --loader-grid: #f1f5f9;
          --loader-floor: #cbd5e1;
          --loader-text: #475569;
          --loader-progress-bg: #e2e8f0;
        }

        .loading-overlay {
          position: fixed;
          inset: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          width: 100vw;
          background-color: var(--loader-bg);
          flex-direction: column;
          overflow: hidden;
          z-index: 999999;
          transition: opacity 0.5s ease-in-out;
          opacity: 1;
        }

        .loading-overlay.fade-out {
          opacity: 0;
          pointer-events: none;
        }

        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 360px;
        }

        .bounce-wrapper {
          height: 240px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          margin-bottom: 35px;
          margin-top: 35px;
          width: 100%;
          overflow: visible;
          position: relative;
        }

        .gym-svg {
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }

        /* --- STICKMAN BONES STYLING --- */
        .stickman-bone {
          stroke: var(--loader-bone);
          stroke-linecap: round;
          fill: none;
          transition: stroke 0.3s;
        }

        .torso-bone {
          stroke-width: 8px;
        }

        .neck-bone {
          stroke-width: 5px;
        }

        .leg-bone {
          stroke-width: 7.5px;
        }

        .arm-bone {
          stroke-width: 7px;
        }

        .forearm-bone {
          stroke-width: 6px;
        }

        .stickman-head {
          fill: var(--loader-head-fill);
          stroke: var(--loader-bone);
          stroke-width: 6px;
        }

        /* --- BACKGROUND GYM ELEMENTS --- */
        .gym-grid {
          stroke: var(--loader-grid);
          stroke-width: 1.5px;
        }

        .gym-floor-line {
          stroke: var(--loader-floor);
          stroke-width: 3px;
          stroke-linecap: round;
        }

        /* Neon Sign Pulse & Flicker */
        .neon-text {
          font-family: 'Montserrat', 'Impact', 'Arial Black', sans-serif;
          font-weight: 900;
          font-size: 26px;
          letter-spacing: 2px;
          fill: rgba(6, 182, 212, 0.05);
          stroke: #06b6d4;
          stroke-width: 1px;
          animation: neon-pulse 5s infinite;
        }

        @keyframes neon-pulse {
          0%, 100% { 
            opacity: 0.75; 
            filter: drop-shadow(0 0 2px rgba(6, 182, 212, 0.3));
          }
          48% { opacity: 0.8; }
          50% { 
            opacity: 1; 
            filter: drop-shadow(0 0 10px rgba(6, 182, 212, 0.75));
          }
          51% { opacity: 0.3; } /* subtle flicker */
          52% { opacity: 1; }
          54% { opacity: 0.5; }
          55% { 
            opacity: 0.95; 
            filter: drop-shadow(0 0 8px rgba(6, 182, 212, 0.6));
          }
        }

        /* --- ANIMATED CHARACTER GROUPS --- */
        
        /* Torso weight-shifting & shaking during lift */
        .torso-group {
          transform-origin: 150px 145px;
          animation: torso-sway 4s infinite ease-in-out;
        }

        @keyframes torso-sway {
          0%, 35%, 50%, 85%, 100% { transform: rotate(0deg); }
          /* Left Arm Curl Squeeze (0.4s to 0.8s) -> leans right */
          10% { transform: rotate(1.5deg); }
          12.5% { transform: rotate(2deg) translate(0.3px, -0.2px); }
          15% { transform: rotate(1deg) translate(-0.3px, 0.2px); }
          17.5% { transform: rotate(1.8deg) translate(0.2px, -0.3px); }
          20% { transform: rotate(1.5deg); }
          
          /* Right Arm Curl Squeeze (2.4s to 2.8s) -> leans left */
          60% { transform: rotate(-1.5deg); }
          62.5% { transform: rotate(-2deg) translate(-0.3px, -0.2px); }
          65% { transform: rotate(-1deg) translate(0.3px, 0.2px); }
          67.5% { transform: rotate(-1.8deg) translate(-0.2px, -0.3px); }
          70% { transform: rotate(-1.5deg); }
        }

        /* Upper Arms pivoting forward to support load */
        .left-arm-group {
          transform-origin: 128px 85px;
          animation: left-upper-arm 4s infinite ease-in-out;
        }

        .right-arm-group {
          transform-origin: 172px 85px;
          animation: right-upper-arm 4s infinite ease-in-out;
        }

        @keyframes left-upper-arm {
          0%, 35%, 100% { transform: rotate(0deg); }
          10%, 20% { transform: rotate(-5deg); }
        }

        @keyframes right-upper-arm {
          0%, 50%, 85%, 100% { transform: rotate(0deg); }
          60%, 70% { transform: rotate(5deg); }
        }

        /* Forearms curling up to shoulders */
        .left-forearm-group {
          transform-origin: 128px 125px;
          animation: left-curl 4s infinite cubic-bezier(0.4, 0, 0.2, 1);
        }

        .right-forearm-group {
          transform-origin: 172px 125px;
          animation: right-curl 4s infinite cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes left-curl {
          0% { transform: rotate(0deg); }
          10% { transform: rotate(-135deg); }
          /* Strain vibration at peak squeeze */
          12.5% { transform: rotate(-133deg); }
          15% { transform: rotate(-137deg); }
          17.5% { transform: rotate(-134deg); }
          20% { transform: rotate(-135deg); }
          /* Smooth extension */
          35% { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }

        @keyframes right-curl {
          0%, 50% { transform: rotate(0deg); }
          60% { transform: rotate(135deg); }
          /* Strain vibration at peak squeeze */
          62.5% { transform: rotate(133deg); }
          65% { transform: rotate(137deg); }
          67.5% { transform: rotate(134deg); }
          70% { transform: rotate(135deg); }
          /* Smooth extension */
          85% { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }

        /* Dumbbell auto-balancing */
        .left-dumbbell-group {
          transform-origin: 128px 160px;
          animation: left-dumbbell-tilt 4s infinite ease-in-out;
        }

        .right-dumbbell-group {
          transform-origin: 172px 160px;
          animation: right-dumbbell-tilt 4s infinite ease-in-out;
        }

        @keyframes left-dumbbell-tilt {
          0%, 35%, 100% { transform: rotate(0deg); }
          10%, 20% { transform: rotate(15deg); }
        }

        @keyframes right-dumbbell-tilt {
          0%, 50%, 85%, 100% { transform: rotate(0deg); }
          60%, 70% { transform: rotate(-15deg); }
        }

        /* --- DETAILED EFFORT & PHYSICAL EFFECTS --- */
        .bicep {
          stroke: var(--loader-bone);
          stroke-width: 8px;
          stroke-linecap: round;
          fill: none;
          opacity: 0;
          transform: scaleX(0.1);
        }

        .left-bicep {
          transform-origin: 128px 107px;
          animation: left-flex 4s infinite ease-in-out;
        }

        .right-bicep {
          transform-origin: 172px 107px;
          animation: right-flex 4s infinite ease-in-out;
        }

        @keyframes left-flex {
          0%, 35%, 100% { transform: scaleX(0.1); opacity: 0; }
          10%, 20% { transform: scaleX(1.4) translateX(-1px); opacity: 1; }
          25% { transform: scaleX(0.6); opacity: 0.3; }
        }

        @keyframes right-flex {
          0%, 50%, 85%, 100% { transform: scaleX(0.1); opacity: 0; }
          60%, 70% { transform: scaleX(1.4) translateX(1px); opacity: 1; }
          75% { transform: scaleX(0.6); opacity: 0.3; }
        }

        /* Sweat Drops */
        .sweat {
          opacity: 0;
          transform: scale(0);
        }

        .sweat-l1 {
          transform-origin: 136px 50px;
          animation: sweat-l1-anim 4s infinite ease-out;
        }

        .sweat-l2 {
          transform-origin: 134px 58px;
          animation: sweat-l2-anim 4s infinite ease-out;
        }

        .sweat-r1 {
          transform-origin: 164px 50px;
          animation: sweat-r1-anim 4s infinite ease-out;
        }

        .sweat-r2 {
          transform-origin: 166px 58px;
          animation: sweat-r2-anim 4s infinite ease-out;
        }

        @keyframes sweat-l1-anim {
          0%, 10% { transform: translate(136px, 50px) scale(0); opacity: 0; }
          12% { opacity: 0.9; transform: translate(122px, 45px) scale(1.1); }
          20% { opacity: 0.7; transform: translate(108px, 55px) scale(0.8); }
          25%, 100% { transform: translate(98px, 65px) scale(0); opacity: 0; }
        }

        @keyframes sweat-l2-anim {
          0%, 12% { transform: translate(134px, 58px) scale(0); opacity: 0; }
          14% { opacity: 0.9; transform: translate(120px, 58px) scale(1.1); }
          22% { opacity: 0.7; transform: translate(106px, 70px) scale(0.8); }
          27%, 100% { transform: translate(96px, 80px) scale(0); opacity: 0; }
        }

        @keyframes sweat-r1-anim {
          0%, 60% { transform: translate(164px, 50px) scale(0); opacity: 0; }
          62% { opacity: 0.9; transform: translate(178px, 45px) scale(1.1); }
          70% { opacity: 0.7; transform: translate(192px, 55px) scale(0.8); }
          75%, 100% { transform: translate(202px, 65px) scale(0); opacity: 0; }
        }

        @keyframes sweat-r2-anim {
          0%, 62% { transform: translate(166px, 58px) scale(0); opacity: 0; }
          64% { opacity: 0.9; transform: translate(180px, 58px) scale(1.1); }
          72% { opacity: 0.7; transform: translate(194px, 70px) scale(0.8); }
          77%, 100% { transform: translate(204px, 80px) scale(0); opacity: 0; }
        }

        /* Floor Shockwave Ripples */
        .foot-ripple {
          opacity: 0;
          transform: scale(0);
        }

        .ripple-left {
          transform-origin: 130px 210px;
          animation: ripple-l-anim 4s infinite cubic-bezier(0.1, 0.8, 0.3, 1);
        }

        .ripple-right {
          transform-origin: 170px 210px;
          animation: ripple-r-anim 4s infinite cubic-bezier(0.1, 0.8, 0.3, 1);
        }

        @keyframes ripple-l-anim {
          0%, 10% { rx: 0; ry: 0; opacity: 0; }
          11% { opacity: 0.85; }
          22% { rx: 24; ry: 7; opacity: 0; }
          100% { rx: 0; ry: 0; opacity: 0; }
        }

        @keyframes ripple-r-anim {
          0%, 60% { rx: 0; ry: 0; opacity: 0; }
          61% { opacity: 0.85; }
          72% { rx: 24; ry: 7; opacity: 0; }
          100% { rx: 0; ry: 0; opacity: 0; }
        }

        /* --- GROUND SHADOWS --- */
        .body-shadow {
          transform-origin: 150px 211px;
          animation: body-shadow-sway 4s infinite ease-in-out;
        }

        @keyframes body-shadow-sway {
          0%, 35%, 50%, 85%, 100% { transform: translateX(0) scaleX(1); opacity: 1; }
          10%, 20% { transform: translateX(3px) scaleX(0.96); opacity: 0.9; }
          60%, 70% { transform: translateX(-3px) scaleX(0.96); opacity: 0.9; }
        }

        .left-db-shadow {
          transform-origin: 128px 211px;
          animation: left-db-shadow-fade 4s infinite ease-in-out;
        }

        .right-db-shadow {
          transform-origin: 172px 211px;
          animation: right-db-shadow-fade 4s infinite ease-in-out;
        }

        @keyframes left-db-shadow-fade {
          0%, 35%, 100% { transform: scale(1) translateX(0); opacity: 1; filter: blur(0px); }
          10%, 20% { transform: scale(0.25) translateX(-24px); opacity: 0.08; filter: blur(3px); }
        }

        @keyframes right-db-shadow-fade {
          0%, 50%, 85%, 100% { transform: scale(1) translateX(0); opacity: 1; filter: blur(0px); }
          60%, 70% { transform: scale(0.25) translateX(24px); opacity: 0.08; filter: blur(3px); }
        }

        /* --- PROGRESS BAR & TEXT --- */
        .progress-bar-container {
          width: 100%;
          height: 5px;
          background-color: var(--loader-progress-bg);
          border-radius: 2.5px;
          overflow: hidden;
          margin-bottom: 16px;
          position: relative;
        }

        .progress-bar {
          height: 100%;
          width: 50%;
          background: linear-gradient(90deg, #00c3ff 0%, #0072ff 100%);
          border-radius: 2.5px;
          position: absolute;
          left: 0;
          box-shadow: 0 0 6px rgba(0, 195, 255, 0.5);
          animation: loading 2s ease-in-out infinite alternate;
        }

        @keyframes loading {
          0% { left: -50%; }
          100% { left: 100%; }
        }

        .loading-text {
          font-size: 15px;
          color: var(--loader-text);
          display: flex;
          align-items: center;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .loading-icon {
          width: 18px;
          height: 18px;
          margin-right: 8px;
          animation: icon-pump 1.5s ease-in-out infinite;
        }

        @keyframes icon-pump {
          0%, 100% { transform: translateY(0) scale(1); fill: #00c3ff; }
          50% { transform: translateY(-3px) scale(1.1); fill: #0072ff; }
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      ` }} />

      <h1 className="sr-only">Workout Loading Screen - Bicep Curls</h1>

      <svg style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} width="0" height="0">
        <defs>
          <linearGradient id="plate-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <radialGradient id="floor-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00c3ff" stopOpacity="1" />
            <stop offset="100%" stopColor="#00c3ff" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      <div className="loader-container">
        <div className="bounce-wrapper">
          <svg className="gym-svg" viewBox="0 0 300 240">
            {/* Gym Wall Grid */}
            <line x1="0" y1="130" x2="300" y2="130" className="gym-grid" />
            <line x1="0" y1="70" x2="300" y2="70" className="gym-grid" />
            <line x1="60" y1="0" x2="60" y2="210" className="gym-grid" />
            <line x1="150" y1="0" x2="150" y2="210" className="gym-grid" />
            <line x1="240" y1="0" x2="240" y2="210" className="gym-grid" />

            {/* Pulsing Gym Neon LED Sign */}
            <text x="150" y="28" className="neon-text" textAnchor="middle">PUMP</text>

            {/* Ground Glow Reflection */}
            <ellipse cx="150" cy="210" rx="110" ry="3.5" fill="url(#floor-glow)" opacity="0.2" />

            {/* Foot Reaction Ripples (Shockwaves) */}
            <ellipse className="foot-ripple ripple-left" cx="130" cy="210" rx="0" ry="0" fill="none" stroke="#00c3ff" strokeWidth="2" />
            <ellipse className="foot-ripple ripple-right" cx="170" cy="210" rx="0" ry="0" fill="none" stroke="#00c3ff" strokeWidth="2" />

            {/* Stationary Ground Shadows */}
            <ellipse cx="130" cy="211" rx="8" ry="2.5" fill="rgba(0,0,0,0.12)" />
            <ellipse cx="170" cy="211" rx="8" ry="2.5" fill="rgba(0,0,0,0.12)" />

            {/* Dynamic Shadows */}
            <ellipse className="body-shadow" cx="150" cy="211" rx="26" ry="5" fill="rgba(0,0,0,0.06)" />
            <ellipse className="left-db-shadow" cx="128" cy="211" rx="13" ry="2.5" fill="rgba(0,0,0,0.05)" />
            <ellipse className="right-db-shadow" cx="172" cy="211" rx="13" ry="2.5" fill="rgba(0,0,0,0.05)" />

            {/* GYM FLOOR LINE */}
            <line x1="30" y1="210" x2="270" y2="210" className="gym-floor-line" />

            {/* Planted Legs */}
            <path d="M 135,145 L 130,178 L 129,204" className="stickman-bone leg-bone" strokeLinejoin="round" />
            <path d="M 165,145 L 170,178 L 171,204" className="stickman-bone leg-bone" strokeLinejoin="round" />

            {/* Sneaker Shoes */}
            <path d="M 122,210 L 136,210 L 134,204 L 124,204 Z" fill="#ff4500" stroke="var(--loader-bone)" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M 164,210 L 178,210 L 176,204 L 166,204 Z" fill="#ff4500" stroke="var(--loader-bone)" strokeWidth="1.8" strokeLinejoin="round" />

            {/* Stylized Gym Shorts */}
            <polygon points="135,144 165,144 168,160 153,160 150,149 147,160 132,160" fill="#ff4500" stroke="var(--loader-bone)" strokeWidth="2" strokeLinejoin="round" />
            <line x1="133.5" y1="158" x2="145.5" y2="158" stroke="#ffffff" strokeWidth="1.2" />
            <line x1="154.5" y1="158" x2="166.5" y2="158" stroke="#ffffff" strokeWidth="1.2" />

            {/* --- TORSO / UPPER BODY GROUP --- */}
            <g className="torso-group">
              <line x1="150" y1="145" x2="150" y2="85" className="stickman-bone torso-bone" />
              <line x1="150" y1="85" x2="150" y2="72" className="stickman-bone neck-bone" />
              <circle cx="150" cy="56" r="14" className="stickman-head" />
              <path d="M 137,52 Q 150,55 163,52" fill="none" stroke="#ff4500" strokeWidth="3.5" strokeLinecap="round" />

              {/* Sweat Drops */}
              <path className="sweat sweat-l1" d="M0,0 C-1,1 -2,2 -2,3.5 C-2,4.8 -1,5.5 0,5.5 C1,5.5 2,4.8 2,3.5 C2,2 1,1 0,0 Z" fill="#00c3ff" />
              <path className="sweat sweat-l2" d="M0,0 C-1,1 -2,2 -2,3.5 C-2,4.8 -1,5.5 0,5.5 C1,5.5 2,4.8 2,3.5 C2,2 1,1 0,0 Z" fill="#00c3ff" />
              <path className="sweat sweat-r1" d="M0,0 C-1,1 -2,2 -2,3.5 C-2,4.8 -1,5.5 0,5.5 C1,5.5 2,4.8 2,3.5 C2,2 1,1 0,0 Z" fill="#00c3ff" />
              <path className="sweat sweat-r2" d="M0,0 C-1,1 -2,2 -2,3.5 C-2,4.8 -1,5.5 0,5.5 C1,5.5 2,4.8 2,3.5 C2,2 1,1 0,0 Z" fill="#00c3ff" />

              {/* --- LEFT ARM GROUP --- */}
              <g className="left-arm-group">
                <line x1="128" y1="85" x2="128" y2="125" className="stickman-bone arm-bone" />
                <path className="bicep left-bicep" d="M 128,95 Q 117,108 128,121" />

                <g className="left-forearm-group">
                  <line x1="128" y1="125" x2="128" y2="160" className="stickman-bone forearm-bone" />

                  <g className="left-dumbbell-group">
                    <line x1="100" y1="160" x2="156" y2="160" stroke="#cbd5e1" strokeWidth="4.5" strokeLinecap="round" />
                    
                    <rect x="108" y="142" width="6.5" height="36" rx="2.2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    <rect x="141.5" y="142" width="6.5" height="36" rx="2.2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    <rect x="101" y="148" width="6.5" height="24" rx="2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    <rect x="148.5" y="148" width="6.5" height="24" rx="2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    
                    <rect x="97" y="157.5" width="4" height="5" rx="1" fill="#94a3b8" />
                    <rect x="155" y="157.5" width="4" height="5" rx="1" fill="#94a3b8" />
                    
                    <line x1="111.25" y1="144" x2="111.25" y2="176" stroke="#00c3ff" strokeWidth="1.6" />
                    <line x1="144.75" y1="144" x2="144.75" y2="176" stroke="#00c3ff" strokeWidth="1.6" />
                  </g>
                </g>
              </g>

              {/* --- RIGHT ARM GROUP --- */}
              <g className="right-arm-group">
                <line x1="172" y1="85" x2="172" y2="125" className="stickman-bone arm-bone" />
                <path className="bicep right-bicep" d="M 172,95 Q 183,108 172,121" />

                <g className="right-forearm-group">
                  <line x1="172" y1="125" x2="172" y2="160" className="stickman-bone forearm-bone" />

                  <g className="right-dumbbell-group">
                    <line x1="144" y1="160" x2="200" y2="160" stroke="#cbd5e1" strokeWidth="4.5" strokeLinecap="round" />
                    
                    <rect x="152" y="142" width="6.5" height="36" rx="2.2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    <rect x="185.5" y="142" width="6.5" height="36" rx="2.2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    <rect x="145" y="148" width="6.5" height="24" rx="2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    <rect x="192.5" y="148" width="6.5" height="24" rx="2" fill="url(#plate-grad)" stroke="#0f172a" strokeWidth="0.8" />
                    
                    <rect x="141" y="157.5" width="4" height="5" rx="1" fill="#94a3b8" />
                    <rect x="199" y="157.5" width="4" height="5" rx="1" fill="#94a3b8" />

                    <line x1="155.25" y1="144" x2="155.25" y2="176" stroke="#00c3ff" strokeWidth="1.6" />
                    <line x1="188.75" y1="144" x2="188.75" y2="176" stroke="#00c3ff" strokeWidth="1.6" />
                  </g>
                </g>
              </g>
            </g>
          </svg>
        </div>
        
        {/* Premium Neon Cyan Progress Bar */}
        <div className="progress-bar-container">
          <div className="progress-bar"></div>
        </div>

        {/* Gym Loading Text with Rotating Dumbbell Icon */}
        <div className="loading-text">
          <svg className="loading-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M6 5h2v14H6V5zm10 0h2v14h-2V5zM3 8h2v8H3V8zm16 0h2v8h-2V8zm-11 3h8v2H8v-2z" />
          </svg>
          Loading Gains...
        </div>
      </div>
    </div>
  );
}
