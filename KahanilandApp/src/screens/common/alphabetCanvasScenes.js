// src/screens/common/alphabetCanvasScenes.js
/**
 * 60fps Video-Style Cartoon Animation Engine for Letters A to Z
 * Replaces static images and legacy video files with smooth, expressive,
 * child-friendly educational animations synchronized with sound effects.
 */

export const PIXAR_SCENE_IMAGES = {};

export const getSceneScriptForLetter = (letterChar) => {
  const l = (letterChar || 'A').toUpperCase();

  const commonHelpers = `
    function drawCartoonEye(x, y, r, irisCol, t, lookX, lookY, blinkPeriod) {
      ctx.save();
      ctx.translate(x, y);
      var period = blinkPeriod || 3.8;
      var blinkPhase = (t + Math.abs(x) * 0.01) % period;
      var eyeScaleY = 1.0;
      if (blinkPhase < 0.14) {
        eyeScaleY = Math.max(0.08, Math.sin((blinkPhase / 0.14) * Math.PI));
        eyeScaleY = 1.0 - (1.0 - eyeScaleY) * 0.92;
      }
      ctx.scale(1.0, eyeScaleY);

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (eyeScaleY > 0.3) {
        var lx = (lookX || 0) * (r * 0.25);
        var ly = (lookY || 0) * (r * 0.25);
        var irisR = r * 0.62;
        var ig = ctx.createRadialGradient(lx - irisR * 0.3, ly - irisR * 0.3, 1, lx, ly, irisR);
        ig.addColorStop(0, irisCol || '#3B82F6');
        ig.addColorStop(1, '#1E293B');
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.arc(lx, ly, irisR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(lx, ly, irisR * 0.56, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(lx - irisR * 0.32, ly - irisR * 0.32, irisR * 0.34, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.arc(lx + irisR * 0.28, ly + irisR * 0.28, irisR * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawCartoonMouth(x, y, w, openAmt, smiling) {
      ctx.save();
      ctx.translate(x, y);
      var h = Math.max(2, (openAmt || 0.4) * w * 0.65);
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.quadraticCurveTo(0, h, w / 2, 0);
      if (smiling) {
        ctx.quadraticCurveTo(0, -h * 0.2, -w / 2, 0);
      } else {
        ctx.lineTo(-w / 2, 0);
      }
      ctx.fill();

      if (h > 5) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.arc(0, h * 0.6, w * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = '#450A0A';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w / 2 - 2, -1);
      ctx.quadraticCurveTo(0, h, w / 2 + 2, -1);
      ctx.stroke();
      ctx.restore();
    }

    function drawCheekBlush(x, y, r) {
      var g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, 'rgba(244, 114, 182, 0.55)');
      g.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawSparkleStar(x, y, r, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      for (var i = 0; i < 4; i++) {
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.25, r * 0.25);
        ctx.rotate(Math.PI / 2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawCinematicOverlays(letter, t) {
      for (var s = 0; s < 5; s++) {
        var sx = 120 + ((s * 95 + t * 22) % 400);
        var sy = 65 + Math.sin(t * 2 + s * 1.5) * 32 + (s % 3) * 28;
        var sr = 3.5 + Math.sin(t * 3 + s) * 1.8;
        drawSparkleStar(sx, sy, sr, t * 1.5 + s);
      }
    }

    function drawButterfly(x, y, col, t) {
      ctx.save();
      ctx.translate(x, y);
      var flap = 0.45 + Math.abs(Math.sin(t * 11)) * 0.55;
      ctx.fillStyle = col || '#F472B6';
      ctx.save();
      ctx.scale(flap, 1);
      ctx.beginPath();
      ctx.ellipse(-6, -3, 7, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, -3, 7, 5, 0.4, 0, Math.PI * 2);
      ctx.ellipse(-5, 4, 5, 4, 0.3, 0, Math.PI * 2);
      ctx.ellipse(5, 4, 5, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-1.2, -6, 2.4, 12);
      ctx.restore();
    }

    function drawHappyChild(x, y, scale, shirtCol, hairCol, t, mouthOpen, lookX) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      var bob = Math.sin(t * 3.5) * 2.5;
      ctx.translate(0, bob);

      // Torso / Shirt
      var sg = ctx.createLinearGradient(-24, 0, 24, 48);
      sg.addColorStop(0, shirtCol || '#3B82F6');
      sg.addColorStop(1, '#1E40AF');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.roundRect(-24, 8, 48, 44, 14);
      ctx.fill();

      // Collar
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, 10, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hair Back
      ctx.fillStyle = hairCol || '#451A03';
      ctx.beginPath();
      ctx.arc(0, -24, 30, 0, Math.PI * 2);
      ctx.fill();

      // Face
      var fg = ctx.createRadialGradient(-6, -26, 4, 0, -20, 28);
      fg.addColorStop(0, '#FFF1F2');
      fg.addColorStop(0.7, '#FED7AA');
      fg.addColorStop(1, '#FDBA74');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, -20, 26, 0, Math.PI * 2);
      ctx.fill();

      // Hair Bangs
      ctx.fillStyle = hairCol || '#451A03';
      ctx.beginPath();
      ctx.arc(0, -26, 26, Math.PI * 1.05, Math.PI * 1.95);
      ctx.quadraticCurveTo(10, -34, 0, -32);
      ctx.quadraticCurveTo(-12, -30, -24, -26);
      ctx.fill();

      // Ears
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(-26, -18, 5, 0, Math.PI * 2);
      ctx.arc(26, -18, 5, 0, Math.PI * 2);
      ctx.fill();

      drawCartoonEye(-9, -20, 6.2, '#451A03', t, lookX || 0, 0, 3.5);
      drawCartoonEye(9, -20, 6.2, '#451A03', t, lookX || 0, 0, 3.5);
      drawCheekBlush(-16, -11, 6);
      drawCheekBlush(16, -11, 6);
      drawCartoonMouth(0, -8, 12, mouthOpen != null ? mouthOpen : 0.45, true);

      ctx.restore();
    }
  `;

  switch (l) {
    case 'A':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 18) % 700 - 60, 48, 0.85);
      drawCloud(((t * 13) + 280) % 700 - 60, 72, 0.65);
      drawGreenHills();

      // Swaying Apple Tree on Left
      var treeSway = Math.sin(t * 1.8) * 2.5;
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.roundRect(128, 130, 30, 145, 6);
      ctx.fill();
      ctx.save();
      ctx.translate(143 + treeSway, 118);
      var canopyGrad = ctx.createRadialGradient(-15, -18, 10, 0, 0, 75);
      canopyGrad.addColorStop(0, '#4ADE80');
      canopyGrad.addColorStop(0.65, '#16A34A');
      canopyGrad.addColorStop(1, '#14532D');
      ctx.fillStyle = canopyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.arc(-36, 12, 38, 0, Math.PI * 2);
      ctx.arc(38, 12, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawApple(118 + treeSway, 104, 0.42, 0);
      drawApple(166 + treeSway, 124, 0.42, 0);

      // Cute fluttering butterfly
      drawButterfly(450 + Math.sin(t * 2) * 30, 125 + Math.cos(t * 3) * 18, '#F472B6', t);

      var rabbitX = 335;
      var rabbitY = 216;
      var isChewing = false;
      var isSmiling = false;
      var appleBites = 0;
      var appleX = 355;
      var appleY = 215;
      var appleScale = 0.85;

      if (t < 2.3) {
        var hopP = t / 2.3;
        rabbitX = 210 + hopP * 115;
        rabbitY = 218 - Math.abs(Math.sin(hopP * Math.PI * 3)) * 28;
        appleX = 355;
        appleY = 92 + hopP * 124;
      } else if (t < 3.5) {
        rabbitX = 325;
        rabbitY = 218 - Math.abs(Math.sin((t - 2.3) * 4)) * 8;
        appleX = 355;
        appleY = 212;
      } else if (t < 6.0) {
        rabbitX = 325;
        rabbitY = 218;
        appleX = 348;
        appleY = 210 + Math.sin(t * 14) * 2;
        isChewing = true;
        appleBites = t > 4.8 ? 2 : 1;
        appleScale = t > 4.8 ? 0.70 : 0.78;
        drawSparkles(340, 175, t);
      } else {
        rabbitX = 325;
        rabbitY = 215 - Math.abs(Math.sin(t * 5)) * 12;
        appleX = 348;
        appleY = 214;
        isSmiling = true;
        appleBites = 2;
        appleScale = 0.65;
        drawSparkles(335, 165, t);
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 40, 0, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rabbitX, 268, 42, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      drawRabbit(rabbitX, rabbitY, 1.12, isChewing, isSmiling, t);
      drawApple(appleX, appleY, appleScale, appleBites);
      drawCinematicOverlays('A', t);
    }
      `;

    case 'B':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 18) % 700 - 60, 48, 0.85);
      drawGreenHills();

      // Ball parabolic bounce timeline synced to 3.4s, 4.8s, 6.2s
      var bounceVal = Math.abs(Math.sin((t - 2.0) * 2.24));
      var ballX = 385 + Math.sin(t * 1.6) * 28;
      var ballY = 252 - bounceVal * 120;
      var squash = bounceVal < 0.2 ? 1.18 : 0.96;
      var stretch = bounceVal < 0.2 ? 0.84 : 1.04;

      // Ground Shadows
      ctx.fillStyle = 'rgba(0, 40, 0, 0.22)';
      ctx.beginPath();
      ctx.ellipse(ballX, 282, 34 * squash, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(235, 278, 44, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3D Soccer Ball
      ctx.save();
      ctx.translate(ballX, ballY);
      ctx.scale(squash, stretch);
      ctx.rotate(t * 3.8);
      var bg = ctx.createRadialGradient(-10, -10, 4, 0, 0, 36);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.7, '#E2E8F0');
      bg.addColorStop(1, '#64748B');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      for (var p = 0; p < 5; p++) {
        var a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 22, Math.sin(a) * 22, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Playful Golden Puppy jumping with ball
      var pupJump = Math.abs(Math.sin(t * 3.2)) * 22;
      ctx.save();
      ctx.translate(235, 232 - pupJump);

      // Wagging tail
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-30, 18);
      ctx.quadraticCurveTo(-48, 4 + Math.sin(t * 14) * 14, -42, -12);
      ctx.stroke();

      var pBody = ctx.createRadialGradient(-6, 12, 4, 0, 18, 38);
      pBody.addColorStop(0, '#FBBF24');
      pBody.addColorStop(0.75, '#F59E0B');
      pBody.addColorStop(1, '#B45309');
      ctx.fillStyle = pBody;
      ctx.beginPath();
      ctx.ellipse(0, 20, 36, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Paws
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.ellipse(-14, 42, 10, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(18, 40, 10, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Head
      var pHead = ctx.createRadialGradient(-5, -20, 4, 0, -14, 32);
      pHead.addColorStop(0, '#FDE68A');
      pHead.addColorStop(0.5, '#FBBF24');
      pHead.addColorStop(1, '#D97706');
      ctx.fillStyle = pHead;
      ctx.beginPath();
      ctx.arc(0, -14, 30, 0, Math.PI * 2);
      ctx.fill();

      // Floppy Ears
      var earBob = Math.sin(t * 7) * 0.18;
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(-26, -12, 11, 22, -0.35 + earBob, 0, Math.PI * 2);
      ctx.ellipse(26, -12, 11, 22, 0.35 - earBob, 0, Math.PI * 2);
      ctx.fill();

      drawCartoonEye(-11, -16, 7.5, '#451A03', t, 0.4, -0.1, 3.5);
      drawCartoonEye(11, -16, 7.5, '#451A03', t, 0.4, -0.1, 3.5);
      drawCheekBlush(-18, -4, 7);
      drawCheekBlush(18, -4, 7);

      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.ellipse(0, -5, 6, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      drawCartoonMouth(0, 5, 16, 0.55, true);
      ctx.restore();

      drawCinematicOverlays('B', t);
    }
      `;

    case 'C':
      return commonHelpers + `
    function drawLetterScene(t) {
      // Cozy sunlit nursery room
      var roomGrad = ctx.createLinearGradient(0, -80, 0, 440);
      roomGrad.addColorStop(0, '#FEF3C7');
      roomGrad.addColorStop(0.65, '#FDE68A');
      roomGrad.addColorStop(1, '#D97706');
      ctx.fillStyle = roomGrad;
      ctx.fillRect(-200, -120, 1040, 600);

      // Sunlit window beam
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(140, 0); ctx.lineTo(290, 0); ctx.lineTo(420, 360); ctx.lineTo(180, 360);
      ctx.fill();

      // Floor rug
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.ellipse(320, 268, 200, 55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Yarn Ball rolling across rug with wavy unraveling strand
      var yarnX = 395 + Math.sin(t * 2.8) * 42;
      var yarnY = 252 - Math.abs(Math.cos(t * 4.5)) * 10;

      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(265, 256);
      ctx.quadraticCurveTo(325, 272 + Math.sin(t * 5) * 8, yarnX, yarnY + 12);
      ctx.stroke();

      ctx.save();
      ctx.translate(yarnX, yarnY);
      ctx.rotate(Math.sin(t * 2.8) * 1.8);
      var yg = ctx.createRadialGradient(-9, -9, 4, 0, 0, 30);
      yg.addColorStop(0, '#93C5FD');
      yg.addColorStop(0.6, '#3B82F6');
      yg.addColorStop(1, '#1D4ED8');
      ctx.fillStyle = yg;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#DBEAFE';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0.3, 2.5);
      ctx.arc(3, -2, 24, 3.1, 5.3);
      ctx.stroke();
      ctx.restore();

      // Cute Tabby Kitten pouncing & batting yarn
      var pounce = Math.abs(Math.sin(t * 3.1)) * 14;
      ctx.save();
      ctx.translate(235 + Math.sin(t * 2.8) * 10, 224 - pounce);

      // Curled tail
      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-32, 24);
      ctx.quadraticCurveTo(-56, 4 + Math.sin(t * 6) * 14, -44, -18);
      ctx.stroke();

      var cBody = ctx.createRadialGradient(-6, 14, 5, 0, 20, 40);
      cBody.addColorStop(0, '#FDBA74');
      cBody.addColorStop(0.65, '#FB923C');
      cBody.addColorStop(1, '#C2410C');
      ctx.fillStyle = cBody;
      ctx.beginPath();
      ctx.ellipse(0, 20, 36, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      var cHead = ctx.createRadialGradient(-5, -20, 5, 0, -16, 32);
      cHead.addColorStop(0, '#FED7AA');
      cHead.addColorStop(0.6, '#FB923C');
      cHead.addColorStop(1, '#C2410C');
      ctx.fillStyle = cHead;
      ctx.beginPath();
      ctx.arc(0, -16, 30, 0, Math.PI * 2);
      ctx.fill();

      // Pointed Ears
      ctx.fillStyle = '#EA580C';
      ctx.beginPath(); ctx.moveTo(-26, -26); ctx.lineTo(-14, -54); ctx.lineTo(-1, -38); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(26, -26); ctx.lineTo(14, -54); ctx.lineTo(1, -38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath(); ctx.moveTo(-21, -28); ctx.lineTo(-14, -46); ctx.lineTo(-5, -36); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(21, -28); ctx.lineTo(14, -46); ctx.lineTo(5, -36); ctx.closePath(); ctx.fill();

      drawCartoonEye(-11, -18, 8, '#10B981', t, 0.5, 0.1, 3.6);
      drawCartoonEye(11, -18, 8, '#10B981', t, 0.5, 0.1, 3.6);
      drawCheekBlush(-19, -6, 7);
      drawCheekBlush(19, -6, 7);

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-19, -8); ctx.lineTo(-40, -12);
      ctx.moveTo(-19, -4); ctx.lineTo(-38, -2);
      ctx.moveTo(19, -8); ctx.lineTo(40, -12);
      ctx.moveTo(19, -4); ctx.lineTo(38, -2);
      ctx.stroke();

      ctx.fillStyle = '#F43F5E';
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(-4, -12); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill();
      drawCartoonMouth(0, -1, 13, 0.45, true);

      // Playful paw batting yarn
      var pawX = 32 + Math.sin(t * 7) * 14;
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.ellipse(pawX, 14, 11, 7.5, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      drawCinematicOverlays('C', t);
    }
      `;

    case 'D':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 16) % 700 - 60, 50, 0.85);
      drawGreenHills();

      // Cute Wooden Doghouse in background left
      ctx.save();
      ctx.translate(185, 222);
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.roundRect(-36, -24, 72, 62, 6);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(-44, -22); ctx.lineTo(0, -56); ctx.lineTo(44, -22); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.arc(0, 18, 16, Math.PI, 0);
      ctx.rect(-16, 18, 32, 20);
      ctx.fill();
      ctx.restore();

      // Animated Puppy running & leaping to catch spinning toy bone
      var leapP = (t % 4.0) / 4.0;
      var dogX = 270 + Math.sin(t * 2.2) * 35;
      var dogY = 226 - Math.abs(Math.sin(t * 3.8)) * 26;

      var boneX = 380 - Math.sin(t * 2.2) * 28;
      var boneY = 148 + Math.sin(t * 4.5) * 30;

      // Ground shadows
      ctx.fillStyle = 'rgba(0, 40, 0, 0.22)';
      ctx.beginPath();
      ctx.ellipse(dogX, 278, 42, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Spinning 3D Cartoon Bone
      ctx.save();
      ctx.translate(boneX, boneY);
      ctx.rotate(Math.sin(t * 3.5) * 0.45);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -6, 48, 12, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-24, -6, 7, 0, Math.PI * 2);
      ctx.arc(-24, 6, 7, 0, Math.PI * 2);
      ctx.arc(24, -6, 7, 0, Math.PI * 2);
      ctx.arc(24, 6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Happy Dog
      ctx.save();
      ctx.translate(dogX, dogY);

      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-34, 16);
      ctx.quadraticCurveTo(-54, 4 + Math.sin(t * 16) * 16, -46, -12);
      ctx.stroke();

      var dBody = ctx.createRadialGradient(-6, 14, 5, 0, 18, 42);
      dBody.addColorStop(0, '#FDBA74');
      dBody.addColorStop(0.6, '#D97706');
      dBody.addColorStop(1, '#92400E');
      ctx.fillStyle = dBody;
      ctx.beginPath();
      ctx.ellipse(0, 18, 40, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Red collar with gold tag
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 20, 5, 0, Math.PI * 2);
      ctx.fill();

      var dHead = ctx.createRadialGradient(-5, -22, 5, 0, -18, 34);
      dHead.addColorStop(0, '#FED7AA');
      dHead.addColorStop(0.6, '#F59E0B');
      dHead.addColorStop(1, '#B45309');
      ctx.fillStyle = dHead;
      ctx.beginPath();
      ctx.arc(0, -18, 32, 0, Math.PI * 2);
      ctx.fill();

      var earWiggle = Math.sin(t * 7) * 0.16;
      ctx.fillStyle = '#92400E';
      ctx.beginPath();
      ctx.ellipse(-28, -14, 12, 24, -0.3 + earWiggle, 0, Math.PI * 2);
      ctx.ellipse(28, -14, 12, 24, 0.3 - earWiggle, 0, Math.PI * 2);
      ctx.fill();

      drawCartoonEye(-12, -21, 8, '#451A03', t, 0.3, -0.2, 3.4);
      drawCartoonEye(12, -21, 8, '#451A03', t, 0.3, -0.2, 3.4);
      drawCheekBlush(-20, -8, 7.5);
      drawCheekBlush(20, -8, 7.5);
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(0, -10, 6.5, 0, Math.PI * 2);
      ctx.fill();
      drawCartoonMouth(0, 1, 16, 0.65, true);

      ctx.restore();
      drawCinematicOverlays('D', t);
    }
      `;

    case 'E':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 15) % 700 - 60, 48, 0.85);
      drawGreenHills();

      // Sparkly watering pond
      var pondGrad = ctx.createRadialGradient(380, 275, 10, 380, 280, 140);
      pondGrad.addColorStop(0, '#7DD3FC');
      pondGrad.addColorStop(1, '#0284C7');
      ctx.fillStyle = pondGrad;
      ctx.beginPath();
      ctx.ellipse(380, 282, 130, 36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pond ripples
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      var rip = (t * 1.4) % 1.0;
      ctx.beginPath();
      ctx.ellipse(390, 282, 20 + rip * 80, 6 + rip * 20, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Cute Baby Elephant flapping ears & spraying rainbow water
      var breath = Math.sin(t * 3) * 3;
      ctx.save();
      ctx.translate(235, 218 + breath);

      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(10, 56, 56, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body
      var eg = ctx.createRadialGradient(-10, 8, 6, 0, 16, 56);
      eg.addColorStop(0, '#CBD5E1');
      eg.addColorStop(0.7, '#94A3B8');
      eg.addColorStop(1, '#475569');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(0, 18, 52, 38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chunky legs
      ctx.fillStyle = '#64748B';
      ctx.beginPath();
      ctx.roundRect(-34, 34, 22, 24, 8);
      ctx.roundRect(12, 34, 22, 24, 8);
      ctx.fill();

      // Head
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(32, -18, 35, 0, Math.PI * 2);
      ctx.fill();

      // Big Flapping Ear
      var earFlap = Math.sin(t * 5) * 0.14;
      ctx.save();
      ctx.translate(6, -20);
      ctx.rotate(earFlap);
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(2, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawCartoonEye(44, -24, 8, '#0284C7', t, 0.4, -0.2, 3.6);
      drawCheekBlush(36, -8, 8);

      // Animated curling trunk
      var trunkCurl = Math.sin(t * 3.5) * 14;
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(58, -10);
      ctx.bezierCurveTo(85, -10, 102 + trunkCurl, -38, 96 + trunkCurl * 0.4, -72);
      ctx.stroke();

      // Spraying water droplets fountain
      for (var w = 0; w < 14; w++) {
        var wp = (t * 2.4 + w * 0.2) % 1.0;
        var wx = 96 + trunkCurl * 0.4 + wp * 105;
        var wy = -72 - Math.sin(wp * Math.PI) * 65 + wp * 95;
        ctx.fillStyle = w % 2 === 0 ? 'rgba(56, 189, 248, ' + (1.0 - wp * 0.5) + ')' : 'rgba(224, 242, 254, ' + (1.0 - wp * 0.5) + ')';
        ctx.beginPath();
        ctx.arc(wx, wy, 5 - wp * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawCinematicOverlays('E', t);
    }
      `;

    case 'F':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('underwater');

      // Shimmering water caustics
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (var c = 0; c < 5; c++) {
        var cx = 90 + ((c * 110 + t * 18) % 520);
        ctx.beginPath();
        ctx.ellipse(cx, 120, 50, 220, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // Swaying Seaweed & Coral Reef
      for (var k = 0; k < 4; k++) {
        var kx = 145 + k * 115;
        ctx.strokeStyle = k % 2 === 0 ? '#10B981' : '#34D399';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(kx, 340);
        ctx.quadraticCurveTo(kx + Math.sin(t * 3 + k) * 20, 260, kx + Math.cos(t * 2.5 + k) * 14, 210);
        ctx.stroke();
      }
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.ellipse(150, 325, 75, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8B5CF6';
      ctx.beginPath();
      ctx.ellipse(490, 330, 85, 55, 0, 0, Math.PI * 2);
      ctx.fill();

      // Vibrant 3D Clownfish swimming figure-8
      var fishX = 315 + Math.sin(t * 1.8) * 75;
      var fishY = 175 + Math.cos(t * 2.4) * 36;
      var fishTilt = Math.sin(t * 1.8) * 0.14;
      ctx.save();
      ctx.translate(fishX, fishY);
      ctx.rotate(fishTilt);

      var fg = ctx.createRadialGradient(-14, -10, 5, 0, 0, 48);
      fg.addColorStop(0, '#FB923C');
      fg.addColorStop(0.7, '#EA580C');
      fg.addColorStop(1, '#9A3412');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 10, 29, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(22, 0, 7, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      var tailWave = Math.sin(t * 9) * 0.28;
      ctx.save();
      ctx.translate(-46, 0);
      ctx.rotate(tailWave);
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-24, -18);
      ctx.quadraticCurveTo(-30, 0, -24, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawCartoonEye(24, -8, 8.5, '#0284C7', t, 0.3, 0, 3.2);
      ctx.fillStyle = '#C2410C';
      ctx.beginPath();
      ctx.ellipse(45, 4, 5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rising Translucent Bubbles
      for (var b = 0; b < 10; b++) {
        var bp = (t * 1.5 + b * 0.25) % 1.0;
        var bx = 140 + ((fishX - 100 + b * 36 + Math.sin(t * 3 + b) * 14) % 360);
        var by = 320 - bp * 290;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(bx, by, 6 + (b % 4), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawCinematicOverlays('F', t);
    }
      `;

    case 'G':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawGreenHills();

      // Wooden Vineyard Pergola
      ctx.fillStyle = '#78350F';
      ctx.fillRect(100, 36, 440, 20);
      ctx.fillRect(130, 50, 18, 225);

      // Hanging Swaying Grape Bunch (Right-Center)
      var sway = Math.sin(t * 2.4) * 0.08;
      ctx.save();
      ctx.translate(385, 56);
      ctx.rotate(sway);
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(-22, 12, 24, 12, -0.4, 0, Math.PI * 2);
      ctx.ellipse(22, 12, 24, 12, 0.4, 0, Math.PI * 2);
      ctx.fill();

      var grapeOffsets = [
        [-22, 42], [0, 40], [22, 42],
        [-30, 68], [-10, 68], [10, 68], [30, 68],
        [-18, 94], [0, 94], [18, 94],
        [-9, 120], [9, 120],
        [0, 144]
      ];
      for (var i = 0; i < grapeOffsets.length; i++) {
        var gx = grapeOffsets[i][0];
        var gy = grapeOffsets[i][1];
        var gr = ctx.createRadialGradient(gx - 4, gy - 4, 2, gx, gy, 15);
        gr.addColorStop(0, '#D8B4FE');
        gr.addColorStop(0.55, '#9333EA');
        gr.addColorStop(1, '#4C1D95');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(gx, gy, 14.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Cute Monkey reaching up & plucking juicy grapes
      var mBob = Math.sin(t * 3.5) * 4;
      ctx.save();
      ctx.translate(250, 218 + mBob);

      // Tail
      ctx.strokeStyle = '#854D0E';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, 24);
      ctx.bezierCurveTo(-52, 18 + Math.sin(t * 4) * 14, -58, -14, -40, -24);
      ctx.stroke();

      // Body
      var mBody = ctx.createRadialGradient(-4, 14, 4, 0, 18, 36);
      mBody.addColorStop(0, '#A16207');
      mBody.addColorStop(1, '#593208');
      ctx.fillStyle = mBody;
      ctx.beginPath();
      ctx.ellipse(0, 18, 30, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.ellipse(0, 20, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Reaching arm plucking a grape
      var reachAng = -0.7 + Math.sin(t * 3.2) * 0.35;
      ctx.save();
      ctx.translate(22, 4);
      ctx.rotate(reachAng);
      ctx.strokeStyle = '#854D0E';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(54, -18);
      ctx.stroke();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.arc(56, -18, 7, 0, Math.PI * 2);
      ctx.fill();
      // Plucked grape in paw
      ctx.fillStyle = '#9333EA';
      ctx.beginPath();
      ctx.arc(62, -22, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Head
      ctx.fillStyle = '#854D0E';
      ctx.beginPath();
      ctx.arc(0, -18, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-28, -18, 12, 0, Math.PI * 2);
      ctx.arc(28, -18, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(-28, -18, 7, 0, Math.PI * 2);
      ctx.arc(28, -18, 7, 0, Math.PI * 2);
      ctx.arc(-8, -20, 12, 0, Math.PI * 2);
      ctx.arc(8, -20, 12, 0, Math.PI * 2);
      ctx.ellipse(0, -10, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCartoonEye(-8, -20, 6, '#451A03', t, 0.3, -0.1, 3.4);
      drawCartoonEye(8, -20, 6, '#451A03', t, 0.3, -0.1, 3.4);
      drawCheekBlush(-15, -9, 6);
      drawCheekBlush(15, -9, 6);
      drawCartoonMouth(0, -6, 12, 0.6, true);
      ctx.restore();

      drawCinematicOverlays('G', t);
    }
      `;

    case 'H':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 16) % 700 - 60, 48, 0.85);
      drawGreenHills();

      // Little Builder stacking colourful house blocks in sequence
      var pWall = Math.min(1, Math.max(0, (t - 0.5) / 1.8));
      var pRoof = Math.min(1, Math.max(0, (t - 2.3) / 1.4));
      var pGlow = Math.min(1, Math.max(0, (t - 3.8) / 1.2));

      // House Foundation & Walls rising smoothly
      ctx.save();
      ctx.translate(345, 272);
      var wallH = 115 * pWall;
      if (wallH > 2) {
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-82, -wallH, 164, wallH, 10);
        ctx.fill();
        ctx.stroke();
      }

      // Red Tiled Roof dropping cleanly onto walls
      if (pRoof > 0.05) {
        var roofDrop = (1 - pRoof) * -65;
        ctx.save();
        ctx.translate(0, roofDrop);
        ctx.fillStyle = '#78350F';
        ctx.fillRect(42, -172, 24, 48);
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.moveTo(-104, -112); ctx.lineTo(0, -182); ctx.lineTo(104, -112);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Chimney smoke puffs once built
      if (pGlow > 0.2) {
        for (var sm = 0; sm < 4; sm++) {
          var sp = (t * 1.4 + sm * 0.25) % 1.0;
          ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.8 - sp * 0.7) + ')';
          ctx.beginPath();
          ctx.arc(54 + Math.sin(sp * 4) * 12, -175 - sp * 55, 7 + sp * 11, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Windows & Door
      if (pWall > 0.65) {
        ctx.fillStyle = pGlow > 0.3 ? '#FEF08A' : '#BAE6FD';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-60, -90, 32, 32, 6);
        ctx.roundRect(28, -90, 32, 32, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#92400E';
        ctx.beginPath();
        ctx.roundRect(-18, -68, 36, 68, [14, 14, 0, 0]);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(10, -34, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Cute Little Builder Character with hard hat waving happily
      var bX = 190;
      var bY = 224;
      drawHappyChild(bX, bY, 0.95, '#3B82F6', '#78350F', t, 0.5, 0.3);
      // Yellow Hard Hat
      ctx.save();
      ctx.translate(bX, bY + Math.sin(t * 3.5) * 2.5 - 32);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, 24, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.roundRect(-28, -2, 56, 7, 3);
      ctx.fill();
      ctx.restore();

      drawCinematicOverlays('H', t);
    }
      `;

    case 'I':
      return commonHelpers + `
    function drawLetterScene(t) {
      // Sunny tropical beach
      var bgGrad = ctx.createLinearGradient(0, -80, 0, 440);
      bgGrad.addColorStop(0, '#38BDF8');
      bgGrad.addColorStop(0.62, '#06B6D4');
      bgGrad.addColorStop(0.64, '#FDE047');
      bgGrad.addColorStop(1, '#EAB308');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-200, -120, 1040, 600);
      drawSun(495, 62, 26, t);

      // Gentle ocean waves
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (var w = 0; w < 5; w++) {
        ctx.beginPath();
        ctx.ellipse(150 + w * 95 + Math.sin(t * 2 + w) * 14, 224, 42, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Happy Child on Left enjoying 3-scoop Ice Cream Cone
      drawHappyChild(245, 214, 1.05, '#EC4899', '#451A03', t, 0.6, 0.4);

      // 3-Scoop Colorful Waffle Cone dancing & leaning toward child
      var icBounce = Math.sin(t * 3.6) * 6;
      var icTilt = -0.15 + Math.sin(t * 2.8) * 0.08;
      ctx.save();
      ctx.translate(362, 185 + icBounce);
      ctx.rotate(icTilt);

      // Waffle Cone
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.moveTo(-28, 20); ctx.lineTo(28, 20); ctx.lineTo(0, 102); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-16, 36); ctx.lineTo(14, 52);
      ctx.moveTo(16, 36); ctx.lineTo(-14, 52);
      ctx.stroke();

      // Scoop 1 Mint
      ctx.fillStyle = '#34D399';
      ctx.beginPath(); ctx.arc(0, 16, 33, 0, Math.PI * 2); ctx.fill();
      // Scoop 2 Mango
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath(); ctx.arc(0, -19, 30, 0, Math.PI * 2); ctx.fill();
      // Scoop 3 Strawberry
      ctx.fillStyle = '#FB7185';
      ctx.beginPath(); ctx.arc(0, -52, 25, 0, Math.PI * 2); ctx.fill();
      // Cherry
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.arc(0, -82, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -92); ctx.quadraticCurveTo(10, -104, 6, -112); ctx.stroke();

      ctx.restore();
      drawSparkles(355, 130, t);
      drawCinematicOverlays('I', t);
    }
      `;

    case 'J':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 18) % 700 - 60, 48, 0.85);
      drawGreenHills();

      // Checkered Picnic Table
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-100, 248, 840, 140);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (var tx = 0; tx < 640; tx += 48) ctx.fillRect(tx, 248, 24, 140);

      // Cute 3D Bear sitting at picnic sipping Juice
      var bBob = Math.sin(t * 3) * 3;
      ctx.save();
      ctx.translate(230, 206 + bBob);

      var bearGrad = ctx.createRadialGradient(-8, 12, 4, 0, 18, 42);
      bearGrad.addColorStop(0, '#D97706');
      bearGrad.addColorStop(0.7, '#92400E');
      bearGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = bearGrad;
      ctx.beginPath(); ctx.ellipse(0, 22, 36, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -16, 30, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-24, -38, 12, 0, Math.PI * 2); ctx.arc(24, -38, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath(); ctx.arc(-24, -38, 6, 0, Math.PI * 2); ctx.arc(24, -38, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -8, 15, 11, 0, 0, Math.PI * 2); ctx.fill();

      drawCartoonEye(-11, -20, 6.5, '#1E293B', t, 0.4, 0, 3.5);
      drawCartoonEye(11, -20, 6.5, '#1E293B', t, 0.4, 0, 3.5);
      drawCheekBlush(-18, -8, 6);
      drawCheekBlush(18, -8, 6);
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(0, -12, 5, 0, Math.PI * 2); ctx.fill();
      drawCartoonMouth(0, -3, 12, 0.5, true);
      ctx.restore();

      // Tall 3D Glass of Sparkling Mango-Orange Juice with Straw
      ctx.save();
      ctx.translate(380, 192 + Math.sin(t * 3.2) * 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath(); ctx.roundRect(-38, -62, 76, 128, [8, 8, 18, 18]); ctx.fill();

      var juiceLevel = -40 + Math.sin(t * 3.8) * 3;
      var jg = ctx.createLinearGradient(-34, 0, 34, 0);
      jg.addColorStop(0, '#EA580C'); jg.addColorStop(0.5, '#FBBF24'); jg.addColorStop(1, '#D97706');
      ctx.fillStyle = jg;
      ctx.beginPath();
      ctx.moveTo(-34, juiceLevel);
      ctx.quadraticCurveTo(0, juiceLevel + 5, 34, juiceLevel);
      ctx.lineTo(32, 60); ctx.quadraticCurveTo(0, 66, -32, 60); ctx.closePath();
      ctx.fill();

      // Rising fizz bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (var b = 0; b < 6; b++) {
        var by = 50 - ((t * 26 + b * 18) % 85);
        ctx.beginPath(); ctx.arc(-20 + b * 8, by, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      // Striped straw leaning toward bear
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-8, 45); ctx.lineTo(-18, -72); ctx.lineTo(-70, -82); ctx.stroke();

      // Orange wheel on rim
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.arc(36, -58, 20, -0.3, Math.PI + 0.3); ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-38, -62, 76, 128, [8, 8, 18, 18]); ctx.stroke();
      ctx.restore();

      drawCinematicOverlays('J', t);
    }
      `;

    case 'K':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 24) % 700 - 60, 56, 0.9);
      drawCloud(((t * 16) + 320) % 700 - 60, 82, 0.65);
      drawGreenHills();

      // Soaring Kite position
      var kx = 375 + Math.sin(t * 2.1) * 58;
      var ky = 112 + Math.cos(t * 2.5) * 26;
      var kRot = Math.sin(t * 2.1) * 0.22;

      // Child on hill holding kite string
      var childX = 215;
      var childY = 232;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(childX + 22, childY - 6);
      ctx.quadraticCurveTo(285, 195 + Math.sin(t * 3) * 14, kx, ky + 15);
      ctx.stroke();

      drawHappyChild(childX, childY, 0.95, '#10B981', '#1E293B', t, 0.55, 0.4);

      // Colorful Diamond Kite
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(kRot);

      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(-36, 0); ctx.lineTo(0, 0); ctx.fill();
      ctx.fillStyle = '#FBBF24'; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(36, 0); ctx.lineTo(0, 0); ctx.fill();
      ctx.fillStyle = '#3B82F6'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(0, 62); ctx.lineTo(0, 0); ctx.fill();
      ctx.fillStyle = '#10B981'; ctx.beginPath(); ctx.moveTo(36, 0); ctx.lineTo(0, 62); ctx.lineTo(0, 0); ctx.fill();

      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, 62); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.stroke();

      drawCartoonEye(-10, -14, 5.5, '#1E293B', t, 0, 0, 3.2);
      drawCartoonEye(10, -14, 5.5, '#1E293B', t, 0, 0, 3.2);
      drawCartoonMouth(0, -1, 10, 0.45, true);

      // Fluttering Ribbon Tail with bows
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 62);
      for (var bw = 1; bw <= 4; bw++) {
        ctx.lineTo(Math.sin(t * 6 + bw) * 14, 62 + bw * 18);
      }
      ctx.stroke();
      ctx.restore();

      drawCinematicOverlays('K', t);
    }
      `;

    case 'L':
      return commonHelpers + `
    function drawLetterScene(t) {
      var savGrad = ctx.createLinearGradient(0, -80, 0, 440);
      savGrad.addColorStop(0, '#EA580C');
      savGrad.addColorStop(0.38, '#F59E0B');
      savGrad.addColorStop(0.75, '#FDE047');
      savGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = savGrad;
      ctx.fillRect(-200, -120, 1040, 600);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath(); ctx.arc(470, 95, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#451A03';
      ctx.beginPath(); ctx.ellipse(475, 200, 60, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(471, 200, 8, 55);

      var rockGrad = ctx.createLinearGradient(0, 250, 0, 400);
      rockGrad.addColorStop(0, '#A8A29E');
      rockGrad.addColorStop(1, '#44403C');
      ctx.fillStyle = rockGrad;
      ctx.beginPath(); ctx.ellipse(320, 308, 220, 65, 0, 0, Math.PI * 2); ctx.fill();

      var isRoaring = t > 2.2 && t < 3.8;
      var lionWalk = Math.sin(t * 2.2) * 28;
      var lionBreath = Math.sin(t * 3.5) * 3;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath(); ctx.ellipse(320 + lionWalk, 278, 56, 14, 0, 0, Math.PI * 2); ctx.fill();

      // Gentle roar soundwave rings when roaring
      if (isRoaring) {
        var rp = (t - 2.2) / 1.6;
        ctx.strokeStyle = 'rgba(254, 240, 138, ' + (0.85 - rp * 0.7) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(320 + lionWalk, 198, 55 + rp * 65, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(320 + lionWalk, 214 + lionBreath);

      // Fluffy Golden Mane
      var maneGrad = ctx.createRadialGradient(0, -22, 10, 0, -22, 58);
      maneGrad.addColorStop(0, '#F59E0B'); maneGrad.addColorStop(0.65, '#D97706'); maneGrad.addColorStop(1, '#92400E');
      ctx.fillStyle = maneGrad;
      ctx.beginPath();
      for (var mp = 0; mp < 14; mp++) {
        var ang = (mp / 14) * Math.PI * 2;
        var rOut = 52 + (mp % 2 === 0 ? 6 : -4) + Math.sin(t * 5 + mp) * 2;
        var mx = Math.cos(ang) * rOut;
        var my = -22 + Math.sin(ang) * rOut;
        if (mp === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
      }
      ctx.closePath();
      ctx.fill();

      var bodyGrad = ctx.createRadialGradient(0, 20, 5, 0, 20, 42);
      bodyGrad.addColorStop(0, '#FDE047'); bodyGrad.addColorStop(0.7, '#FBBF24'); bodyGrad.addColorStop(1, '#D97706');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath(); ctx.ellipse(0, 22, 40, 30, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.ellipse(-22, 46 + Math.sin(t * 4) * 3, 14, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(22, 46 - Math.sin(t * 4) * 3, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      var headGrad = ctx.createRadialGradient(-6, -28, 5, 0, -22, 38);
      headGrad.addColorStop(0, '#FEF08A'); headGrad.addColorStop(0.5, '#FBBF24'); headGrad.addColorStop(1, '#D97706');
      ctx.fillStyle = headGrad;
      ctx.beginPath(); ctx.arc(0, -22, 36, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#D97706';
      ctx.beginPath(); ctx.arc(-28, -48, 12, 0, Math.PI * 2); ctx.arc(28, -48, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath(); ctx.arc(-28, -48, 7, 0, Math.PI * 2); ctx.arc(28, -48, 7, 0, Math.PI * 2); ctx.fill();

      drawCartoonEye(-13, -26, 8.5, '#B45309', t, 0, 0, 3.8);
      drawCartoonEye(13, -26, 8.5, '#B45309', t, 0, 0, 3.8);
      drawCheekBlush(-22, -12, 7);
      drawCheekBlush(22, -12, 7);

      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath(); ctx.ellipse(0, -10, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.beginPath(); ctx.arc(0, -15, 5, 0, Math.PI * 2); ctx.fill();
      drawCartoonMouth(0, -6, 15, isRoaring ? 1.0 : 0.55, true);

      var tailPhase = Math.sin(t * 4) * 16;
      ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-32, 28); ctx.quadraticCurveTo(-55, 18 + tailPhase, -52, -4); ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.beginPath(); ctx.arc(-52, -4, 10, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
      drawButterfly(210 + Math.sin(t * 2) * 25, 135 + Math.cos(t * 3) * 15, '#FDE047', t);
      drawCinematicOverlays('L', t);
    }
      `;

    case 'M':
      return commonHelpers + `
    function drawLetterScene(t) {
      var jg = ctx.createLinearGradient(0, -80, 0, 440);
      jg.addColorStop(0, '#064E3B'); jg.addColorStop(0.5, '#047857'); jg.addColorStop(1, '#022C22');
      ctx.fillStyle = jg;
      ctx.fillRect(-200, -120, 1040, 600);

      ctx.fillStyle = 'rgba(254, 240, 138, 0.12)';
      for (var sb = 0; sb < 4; sb++) {
        ctx.beginPath();
        ctx.moveTo(80 + sb * 140, 0); ctx.lineTo(130 + sb * 140, 0);
        ctx.lineTo(240 + sb * 140, 360); ctx.lineTo(160 + sb * 140, 360);
        ctx.fill();
      }

      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.ellipse(125, 65, 78, 36, 0.4, 0, Math.PI * 2);
      ctx.ellipse(515, 75, 78, 36, -0.4, 0, Math.PI * 2);
      ctx.fill();

      var swingAngle = Math.sin(t * 2.4) * 0.28;
      ctx.save();
      ctx.translate(320, -10);
      ctx.rotate(swingAngle);

      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(6, 85, 0, 170);
      ctx.stroke();

      ctx.translate(0, 174);

      var tailCurl = Math.sin(t * 3.8) * 16;
      ctx.strokeStyle = '#854D0E';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-16, 24);
      ctx.bezierCurveTo(-45, 34 + tailCurl, -55, 58 - tailCurl, -38, 72);
      ctx.stroke();

      var mBody = ctx.createRadialGradient(0, 16, 5, 0, 16, 36);
      mBody.addColorStop(0, '#A16207'); mBody.addColorStop(0.7, '#854D0E'); mBody.addColorStop(1, '#593208');
      ctx.fillStyle = mBody;
      ctx.beginPath(); ctx.ellipse(0, 18, 32, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath(); ctx.ellipse(0, 20, 18, 16, 0, 0, Math.PI * 2); ctx.fill();

      // Curved Banana held in hand
      ctx.save();
      ctx.translate(24, 8);
      ctx.rotate(-0.35 + Math.sin(t * 3.2) * 0.14);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, 0, 20, 0.4, 2.4); ctx.stroke();
      ctx.fillStyle = '#65A30D';
      ctx.beginPath(); ctx.arc(14, 13, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      var mHead = ctx.createRadialGradient(-4, -22, 6, 0, -18, 34);
      mHead.addColorStop(0, '#CA8A04'); mHead.addColorStop(0.65, '#854D0E'); mHead.addColorStop(1, '#593208');
      ctx.fillStyle = mHead;
      ctx.beginPath(); ctx.arc(0, -18, 30, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#854D0E';
      ctx.beginPath(); ctx.arc(-30, -18, 12, 0, Math.PI * 2); ctx.arc(30, -18, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath(); ctx.arc(-30, -18, 7.5, 0, Math.PI * 2); ctx.arc(30, -18, 7.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(-9, -20, 13, 0, Math.PI * 2); ctx.arc(9, -20, 13, 0, Math.PI * 2);
      ctx.ellipse(0, -10, 19, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCartoonEye(-9, -20, 6.5, '#451A03', t, 0, 0, 3.2);
      drawCartoonEye(9, -20, 6.5, '#451A03', t, 0, 0, 3.2);
      drawCheekBlush(-17, -8, 6);
      drawCheekBlush(17, -8, 6);
      ctx.fillStyle = '#78350F';
      ctx.beginPath(); ctx.arc(0, -14, 3.5, 0, Math.PI * 2); ctx.fill();
      drawCartoonMouth(0, -6, 14, t > 5.0 ? 0.75 : 0.5, true);

      ctx.restore();
      drawCinematicOverlays('M', t);
    }
      `;

    case 'N':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 15) % 700 - 60, 48, 0.85);

      // Flowering Tree Branch
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.roundRect(95, 228, 450, 26, 12);
      ctx.fill();

      // Spring blossoms
      for (var b = 0; b < 6; b++) {
        ctx.fillStyle = '#FBCFE8';
        ctx.beginPath(); ctx.arc(140 + b * 70, 224 + (b % 2) * 14, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(140 + b * 70, 224 + (b % 2) * 14, 3.5, 0, Math.PI * 2); ctx.fill();
      }

      // Woven Nest
      var nestGrad = ctx.createRadialGradient(345, 215, 10, 345, 225, 76);
      nestGrad.addColorStop(0, '#B45309'); nestGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = nestGrad;
      ctx.beginPath(); ctx.ellipse(345, 224, 72, 34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#92400E'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(345, 216, 60, 20, 0, 0, Math.PI * 2); ctx.stroke();

      // 3 Chirping Baby Chicks
      var chickOffsets = [-28, 0, 28];
      for (var c = 0; c < 3; c++) {
        var cx = 345 + chickOffsets[c];
        var cy = 196 + Math.sin(t * 7 + c * 1.8) * 4;
        ctx.fillStyle = '#FDE047';
        ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
        drawCartoonEye(cx - 5, cy - 4, 3.8, '#1E293B', t, -0.3, -0.2, 3.2);
        drawCartoonEye(cx + 5, cy - 4, 3.8, '#1E293B', t, -0.3, -0.2, 3.2);
        var beakOpen = 3 + Math.abs(Math.sin(t * 8 + c)) * 5;
        ctx.fillStyle = '#F97316';
        ctx.beginPath(); ctx.moveTo(cx - 4, cy + 2); ctx.lineTo(cx + 4, cy + 2); ctx.lineTo(cx, cy + 2 + beakOpen); ctx.closePath(); ctx.fill();
      }

      // Mother Bird flying in & perching by nest
      var flyP = Math.min(1, t / 2.2);
      var easeFly = 1 - Math.pow(1 - flyP, 3);
      var mbX = 145 + easeFly * 95;
      var mbY = 125 + easeFly * 66 + (flyP >= 1 ? Math.sin(t * 4) * 3 : Math.sin(t * 9) * 8);
      var wingFlap = flyP < 1 ? Math.sin(t * 18) * 0.55 : Math.sin(t * 5) * 0.14;

      ctx.save();
      ctx.translate(mbX, mbY);
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath(); ctx.ellipse(0, 8, 26, 18, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(18, -8, 16, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(-4, 2);
      ctx.rotate(wingFlap);
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath(); ctx.ellipse(-10, -4, 18, 10, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawCartoonEye(22, -10, 4.2, '#0F172A', t, 0.3, 0, 3.4);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath(); ctx.moveTo(32, -9); ctx.lineTo(46, -5); ctx.lineTo(32, -1); ctx.closePath(); ctx.fill();
      ctx.restore();

      // Floating musical notes
      ctx.fillStyle = '#F43F5E';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('♪', 330 + Math.sin(t * 3) * 10, 152 - (t * 14) % 30);
      ctx.fillText('♫', 368 + Math.cos(t * 3) * 10, 144 - (t * 16) % 34);

      drawCinematicOverlays('N', t);
    }
      `;

    case 'O':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawGreenHills();

      // Wooden Orchard Table
      var tableGrad = ctx.createLinearGradient(0, 260, 0, 360);
      tableGrad.addColorStop(0, '#D97706'); tableGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = tableGrad;
      ctx.beginPath(); ctx.roundRect(100, 264, 440, 76, 12); ctx.fill();

      // Cute Rabbit peeling & enjoying juicy orange slice on left
      drawRabbit(215, 215 + Math.sin(t * 4) * 3, 1.0, t > 4.0, true, t);

      // Whole Bouncing 3D Orange
      var ob = Math.abs(Math.sin(t * 3.2));
      var oy = 224 - ob * 36;
      ctx.save();
      ctx.translate(345, oy);
      var og = ctx.createRadialGradient(-16, -16, 6, 0, 0, 46);
      og.addColorStop(0, '#FED7AA'); og.addColorStop(0.3, '#FB923C'); og.addColorStop(0.8, '#EA580C'); og.addColorStop(1, '#9A3412');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#15803D';
      ctx.beginPath(); ctx.roundRect(-4, -52, 8, 12, 3); ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath(); ctx.ellipse(15, -52, 18, 9, 0.35 - Math.sin(t * 3) * 0.08, 0, Math.PI * 2); ctx.fill();

      drawCartoonEye(-13, -6, 7.5, '#7C2D12', t, 0, 0, 3.6);
      drawCartoonEye(13, -6, 7.5, '#7C2D12', t, 0, 0, 3.6);
      drawCheekBlush(-21, 6, 7.5);
      drawCheekBlush(21, 6, 7.5);
      drawCartoonMouth(0, 12, 15, 0.6, true);
      ctx.restore();

      // Juicy Orange Slice Wedge beside it
      ctx.save();
      ctx.translate(432, 240);
      ctx.rotate(0.2 + Math.sin(t * 3) * 0.06);
      ctx.fillStyle = '#EA580C';
      ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFEDD5';
      ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FFEDD5'; ctx.lineWidth = 1.6;
      for (var seg = 1; seg < 6; seg++) {
        var sa = (seg * Math.PI) / 6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sa) * 28, Math.sin(sa) * 28); ctx.stroke();
      }
      ctx.restore();

      drawCinematicOverlays('O', t);
    }
      `;

    case 'P':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawCloud((t * 15) % 700 - 60, 48, 0.85);
      drawGreenHills();

      // Tropical Tree Branch
      ctx.fillStyle = '#78350F';
      ctx.beginPath(); ctx.roundRect(110, 224, 420, 24, 12); ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(165, 220, 26, 12, -0.3, 0, Math.PI * 2);
      ctx.ellipse(465, 220, 26, 12, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Scarlet Macaw flying in & perching
      var flyP = Math.min(1, t / 1.8);
      var easeFly = 1 - Math.pow(1 - flyP, 3);
      var px = 175 + easeFly * 145;
      var py = 105 + easeFly * 72 + Math.sin(t * 4.5) * 3;
      var wingFlap = flyP < 1 ? Math.sin(t * 16) * 0.5 : Math.sin(t * 5) * 0.12;
      var beakTalk = Math.abs(Math.sin(t * 8)) * 5;

      ctx.save();
      ctx.translate(px, py);

      // Long Tail Feathers
      ctx.fillStyle = '#2563EB';
      ctx.beginPath(); ctx.moveTo(-14, 34); ctx.lineTo(-42, 92); ctx.lineTo(-22, 94); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath(); ctx.moveTo(-6, 36); ctx.lineTo(-24, 96); ctx.lineTo(-8, 96); ctx.closePath(); ctx.fill();

      // Red 3D Body & Head
      var pb = ctx.createRadialGradient(-8, 4, 5, 0, 12, 42);
      pb.addColorStop(0, '#F87171'); pb.addColorStop(0.7, '#DC2626'); pb.addColorStop(1, '#991B1B');
      ctx.fillStyle = pb;
      ctx.beginPath(); ctx.ellipse(0, 12, 30, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -30, 24, 0, Math.PI * 2); ctx.fill();

      // Yellow & Blue Flapping Wing
      ctx.save();
      ctx.translate(-14, 2);
      ctx.rotate(wingFlap);
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath(); ctx.ellipse(-10, 10, 14, 28, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2563EB';
      ctx.beginPath(); ctx.ellipse(-12, 24, 10, 22, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // White eye patch & eye
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(7, -33, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
      drawCartoonEye(8, -34, 6, '#1E293B', t, 0.3, 0, 3.4);

      // Talking Curved Beak
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.moveTo(18, -34); ctx.quadraticCurveTo(40, -28, 28, -14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.moveTo(18, -22); ctx.lineTo(28, -18 + beakTalk); ctx.lineTo(18, -14); ctx.closePath(); ctx.fill();

      ctx.restore();

      // Musical speech notes
      ctx.fillStyle = '#7C3AED';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('🎶', 378 + Math.sin(t * 3) * 10, 132 - (t * 14) % 28);
      ctx.fillText('🎵', 410 + Math.cos(t * 3) * 10, 118 - (t * 16) % 30);

      drawCinematicOverlays('P', t);
    }
      `;

    case 'Q':
      return commonHelpers + `
    function drawLetterScene(t) {
      var qg = ctx.createLinearGradient(0, -80, 0, 440);
      qg.addColorStop(0, '#701A75'); qg.addColorStop(0.42, '#C026D3'); qg.addColorStop(0.75, '#F472B6'); qg.addColorStop(1, '#FDE047');
      ctx.fillStyle = qg;
      ctx.fillRect(-200, -120, 1040, 600);

      // Castle Spires & Fluttering Banners
      ctx.fillStyle = '#4A044E';
      ctx.beginPath();
      ctx.moveTo(120, 240); ctx.lineTo(155, 92); ctx.lineTo(190, 240);
      ctx.moveTo(450, 240); ctx.lineTo(485, 92); ctx.lineTo(520, 240);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(155, 92); ctx.lineTo(188, 104 + Math.sin(t * 5) * 4); ctx.lineTo(155, 116); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(485, 92); ctx.lineTo(518, 104 + Math.sin(t * 5) * 4); ctx.lineTo(485, 116); ctx.fill();

      // Balcony
      ctx.fillStyle = '#64748B';
      ctx.fillRect(150, 236, 340, 124);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(142, 220, 356, 12);

      // Fairytale Queen
      var qBob = Math.sin(t * 3) * 2.5;
      ctx.save();
      ctx.translate(320, 174 + qBob);

      var gownGrad = ctx.createLinearGradient(-44, 0, 44, 0);
      gownGrad.addColorStop(0, '#6B21A8'); gownGrad.addColorStop(0.5, '#A855F7'); gownGrad.addColorStop(1, '#581C87');
      ctx.fillStyle = gownGrad;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(-24, 24, -46, 74); ctx.quadraticCurveTo(0, 82, 46, 74); ctx.quadraticCurveTo(24, 24, 0, -10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(0, -10, 26, 11, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#EAB308';
      ctx.beginPath(); ctx.ellipse(-26, -24, 13, 26, -0.2, 0, Math.PI * 2); ctx.ellipse(26, -24, 13, 26, 0.2, 0, Math.PI * 2); ctx.fill();

      var skinGrad = ctx.createRadialGradient(-6, -42, 5, 0, -38, 30);
      skinGrad.addColorStop(0, '#FFF1F2'); skinGrad.addColorStop(0.7, '#FED7AA'); skinGrad.addColorStop(1, '#FDBA74');
      ctx.fillStyle = skinGrad;
      ctx.beginPath(); ctx.arc(0, -38, 28, 0, Math.PI * 2); ctx.fill();

      // Golden Crown
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(-24, -60); ctx.lineTo(-18, -84); ctx.lineTo(-8, -66); ctx.lineTo(0, -90);
      ctx.lineTo(8, -66); ctx.lineTo(18, -84); ctx.lineTo(24, -60); ctx.closePath();
      ctx.fill();
      var gems = ['#EF4444', '#3B82F6', '#10B981'];
      for (var gi = 0; gi < 3; gi++) {
        ctx.fillStyle = gems[gi];
        ctx.beginPath(); ctx.arc(-12 + gi * 12, -64, 3, 0, Math.PI * 2); ctx.fill();
      }

      drawCartoonEye(-10, -38, 7, '#7C3AED', t, 0, 0, 3.8);
      drawCartoonEye(10, -38, 7, '#7C3AED', t, 0, 0, 3.8);
      drawCheekBlush(-17, -26, 7);
      drawCheekBlush(17, -26, 7);
      drawCartoonMouth(0, -22, 12, 0.45, true);

      // Waving Hand
      ctx.save();
      ctx.translate(36, -12);
      ctx.rotate(Math.sin(t * 6) * 0.4);
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath(); ctx.arc(0, -10, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Star Scepter
      ctx.save();
      ctx.translate(-40, 4);
      ctx.rotate(-0.25 + Math.sin(t * 2.5) * 0.12);
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, -34); ctx.stroke();
      drawSparkleStar(0, -38, 12, t * 2);
      ctx.restore();

      ctx.restore();
      drawCinematicOverlays('Q', t);
    }
      `;

    case 'R':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawGreenHills();

      // Wildflowers
      for (var f = 0; f < 6; f++) {
        var fx = 150 + f * 65;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(fx, 286, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(fx, 286, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      var hopPhase = (t * 3.2) % Math.PI;
      var sinHop = Math.sin(hopPhase);
      var rx = 310 + Math.sin(t * 1.4) * 30;
      var ry = 222 - sinHop * 26;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath(); ctx.ellipse(rx, 276, 44, 12, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(rx, ry);

      ctx.fillStyle = '#F1F5F9';
      ctx.beginPath(); ctx.arc(-36, 18, 12, 0, Math.PI * 2); ctx.fill();

      var bGrad = ctx.createRadialGradient(-8, 8, 6, 0, 16, 42);
      bGrad.addColorStop(0, '#FFFFFF'); bGrad.addColorStop(0.75, '#F1F5F9'); bGrad.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = bGrad;
      ctx.beginPath(); ctx.ellipse(0, 18, 36, 28, 0, 0, Math.PI * 2); ctx.fill();

      var earWiggle = Math.sin(t * 6) * 0.14;
      ctx.save();
      ctx.translate(-13, -28); ctx.rotate(-0.16 + earWiggle);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, -24, 11, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F472B6'; ctx.beginPath(); ctx.ellipse(0, -22, 6, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(13, -28); ctx.rotate(0.16 - earWiggle);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, -24, 11, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F472B6'; ctx.beginPath(); ctx.ellipse(0, -22, 6, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, -14, 30, 0, Math.PI * 2); ctx.fill();

      drawCartoonEye(-11, -18, 7.5, '#78350F', t, 0, 0, 3.4);
      drawCartoonEye(11, -18, 7.5, '#78350F', t, 0, 0, 3.4);
      drawCheekBlush(-19, -5, 7);
      drawCheekBlush(19, -5, 7);
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath(); ctx.arc(0, -8, 4.5, 0, Math.PI * 2); ctx.fill();
      drawCartoonMouth(0, -1, 13, 0.5, true);

      // Crunchy 3D Orange Carrot
      ctx.save();
      ctx.translate(18, 14);
      ctx.rotate(-0.4 + Math.sin(t * 10) * 0.08);
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.moveTo(-9, -16); ctx.lineTo(9, -16); ctx.lineTo(2, 20); ctx.lineTo(-2, 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath(); ctx.ellipse(0, -22, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.restore();
      drawCinematicOverlays('R', t);
    }
      `;

    case 'S':
      return commonHelpers + `
    function drawLetterScene(t) {
      var sg = ctx.createLinearGradient(0, -80, 0, 440);
      sg.addColorStop(0, '#0284C7'); sg.addColorStop(0.45, '#38BDF8'); sg.addColorStop(0.85, '#BAE6FD'); sg.addColorStop(1, '#F0F9FF');
      ctx.fillStyle = sg;
      ctx.fillRect(-200, -120, 1040, 600);

      // Rainbow Arch
      var rColors = ['rgba(239,68,68,0.34)', 'rgba(249,115,22,0.34)', 'rgba(234,179,8,0.34)', 'rgba(34,197,94,0.34)', 'rgba(59,130,246,0.34)'];
      for (var rb = 0; rb < 5; rb++) {
        ctx.strokeStyle = rColors[rb];
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(320, 355, 225 - rb * 10, Math.PI, Math.PI * 2);
        ctx.stroke();
      }

      drawCloud((t * 16) % 700 - 60, 180, 0.85);
      drawCloud(((t * 12) + 320) % 700 - 60, 205, 0.7);

      // Rising Smiling Golden Sun
      var rise = Math.min(1, t / 2.6);
      var easeRise = 1 - Math.pow(1 - rise, 3);
      var sunY = 235 - easeRise * 92 + Math.sin(t * 2.4) * 5;

      ctx.save();
      ctx.translate(320, sunY);
      var auraGrad = ctx.createRadialGradient(0, 0, 45, 0, 0, 130);
      auraGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.rotate(t * 0.4);
      for (var r = 0; r < 12; r++) {
        var rayWave = Math.sin(t * 4 + r) * 7;
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(-14, -60); ctx.quadraticCurveTo(-14 + rayWave, -88, 0, -108); ctx.quadraticCurveTo(14 + rayWave, -88, 14, -60);
        ctx.closePath(); ctx.fill();
        ctx.rotate(Math.PI / 6);
      }
      ctx.restore();

      var sung = ctx.createRadialGradient(-20, -20, 8, 0, 0, 68);
      sung.addColorStop(0, '#FEF9C3'); sung.addColorStop(0.6, '#FACC15'); sung.addColorStop(1, '#D97706');
      ctx.fillStyle = sung;
      ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.fill();

      drawCartoonEye(-20, -12, 11, '#1E293B', t, 0, 0, 3.4);
      drawCartoonEye(20, -12, 11, '#1E293B', t, 0, 0, 3.4);
      drawCheekBlush(-32, 10, 11);
      drawCheekBlush(32, 10, 11);
      drawCartoonMouth(0, 16, 28, 0.75, true);
      ctx.restore();

      drawGreenHills();
      drawCinematicOverlays('S', t);
    }
      `;

    case 'T':
      return commonHelpers + `
    function drawLetterScene(t) {
      var bg = ctx.createLinearGradient(0, -80, 0, 440);
      bg.addColorStop(0, '#064E3B'); bg.addColorStop(0.55, '#047857'); bg.addColorStop(1, '#022C22');
      ctx.fillStyle = bg;
      ctx.fillRect(-200, -120, 1040, 600);

      // Bamboo stalks
      for (var bm = 0; bm < 6; bm++) {
        var bmx = 115 + bm * 82;
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(bmx, 0, 16, 360);
        ctx.fillStyle = '#14532D';
        for (var n = 0; n < 4; n++) ctx.fillRect(bmx - 2, 55 + n * 78, 20, 5);
      }

      ctx.fillStyle = '#78716C';
      ctx.beginPath(); ctx.ellipse(320, 305, 210, 55, 0, 0, Math.PI * 2); ctx.fill();

      // Playful Pouncing Tiger Cub
      var pounce = Math.abs(Math.sin(t * 2.8)) * 18;
      var cubX = 300 + Math.sin(t * 1.8) * 24;
      ctx.save();
      ctx.translate(cubX, 222 - pounce);

      // Striped Tail
      ctx.strokeStyle = '#EA580C'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-34, 22); ctx.quadraticCurveTo(-56, 12 + Math.sin(t * 4) * 14, -50, -8); ctx.stroke();

      var tBody = ctx.createRadialGradient(0, 18, 6, 0, 18, 40);
      tBody.addColorStop(0, '#FB923C'); tBody.addColorStop(0.65, '#EA580C'); tBody.addColorStop(1, '#9A3412');
      ctx.fillStyle = tBody;
      ctx.beginPath(); ctx.ellipse(0, 20, 40, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF7ED';
      ctx.beginPath(); ctx.ellipse(0, 22, 22, 16, 0, 0, Math.PI * 2); ctx.fill();

      var tHead = ctx.createRadialGradient(-6, -24, 6, 0, -18, 36);
      tHead.addColorStop(0, '#FED7AA'); tHead.addColorStop(0.45, '#FB923C'); tHead.addColorStop(1, '#9A3412');
      ctx.fillStyle = tHead;
      ctx.beginPath(); ctx.arc(0, -18, 35, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#9A3412';
      ctx.beginPath(); ctx.arc(-28, -42, 12, 0, Math.PI * 2); ctx.arc(28, -42, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF7ED';
      ctx.beginPath(); ctx.arc(-28, -42, 7, 0, Math.PI * 2); ctx.arc(28, -42, 7, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(-4, -38); ctx.lineTo(4, -38); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-34, -20); ctx.lineTo(-22, -18); ctx.lineTo(-32, -14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(34, -20); ctx.lineTo(22, -18); ctx.lineTo(32, -14); ctx.closePath(); ctx.fill();

      drawCartoonEye(-13, -20, 8, '#10B981', t, 0.3, -0.1, 3.6);
      drawCartoonEye(13, -20, 8, '#10B981', t, 0.3, -0.1, 3.6);
      drawCheekBlush(-21, -8, 7.5);
      drawCheekBlush(21, -8, 7.5);
      ctx.fillStyle = '#FFF7ED';
      ctx.beginPath(); ctx.ellipse(0, -6, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-5, -13); ctx.lineTo(5, -13); ctx.closePath(); ctx.fill();
      drawCartoonMouth(0, -2, 14, 0.6, true);
      ctx.restore();

      // Fluttering Jungle Leaf that tiger cub plays with
      var lx = 415 + Math.sin(t * 3.5) * 26;
      var ly = 168 + Math.cos(t * 4) * 22;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(t * 5) * 0.5);
      ctx.fillStyle = '#84CC16';
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawCinematicOverlays('T', t);
    }
      `;

    case 'U':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('rain');

      // Rain Puddle & Ripples
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(320, 294, 165, 36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      for (var rip = 0; rip < 3; rip++) {
        var rp = (t * 1.5 + rip * 0.33) % 1.0;
        ctx.beginPath(); ctx.ellipse(320, 294, rp * 150, rp * 32, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Falling Raindrops
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 2;
      for (var r = 0; r < 24; r++) {
        var rx = 110 + ((r * 34 + t * 50) % 440);
        var ry = (t * 250 + r * 24) % 320;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
      }

      // Cute Child in yellow raincoat holding opening Rainbow Umbrella
      drawHappyChild(295, 224, 0.92, '#FACC15', '#451A03', t, 0.5, 0);

      // Opening & Twirling 3D Rainbow Umbrella
      var openAmt = Math.min(1, 0.35 + t / 1.4);
      var uBob = Math.sin(t * 3.2) * 4;
      ctx.save();
      ctx.translate(320, 146 + uBob);
      ctx.rotate(Math.sin(t * 2.4) * 0.1);

      var panels = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#A855F7'];
      var rad = 78 * openAmt;
      for (var seg = 0; seg < 6; seg++) {
        var sA = Math.PI + (seg * Math.PI) / 6;
        var eA = sA + Math.PI / 6;
        ctx.fillStyle = panels[seg];
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rad, sA, eA); ctx.closePath(); ctx.fill();
      }

      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, 74);
      ctx.arc(-12, 74, 12, 0, Math.PI);
      ctx.stroke();

      ctx.restore();
      drawCinematicOverlays('U', t);
    }
      `;

    case 'V':
      return commonHelpers + `
    function drawLetterScene(t) {
      var vSky = ctx.createLinearGradient(0, -80, 0, 240);
      vSky.addColorStop(0, '#38BDF8'); vSky.addColorStop(0.65, '#BAE6FD'); vSky.addColorStop(1, '#FED7AA');
      ctx.fillStyle = vSky;
      ctx.fillRect(-200, -120, 1040, 360);
      drawSun(495, 62, 26, t);

      // Ocean
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(-200, 188, 1040, 52);

      // Scrolling Coastal Palm Trees
      for (var pt = 0; pt < 3; pt++) {
        var ptx = 600 - ((t * 110 + pt * 220) % 620);
        ctx.fillStyle = '#92400E';
        ctx.fillRect(ptx, 165, 8, 55);
        ctx.fillStyle = '#16A34A';
        ctx.beginPath(); ctx.ellipse(ptx - 10, 165, 16, 6, -0.3, 0, Math.PI * 2); ctx.ellipse(ptx + 14, 165, 16, 6, 0.3, 0, Math.PI * 2); ctx.fill();
      }

      // Coastal Road
      ctx.fillStyle = '#475569';
      ctx.fillRect(-200, 236, 1040, 160);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 5;
      ctx.setLineDash([34, 24]);
      ctx.lineDashOffset = -t * 190;
      ctx.beginPath(); ctx.moveTo(0, 290); ctx.lineTo(640, 290); ctx.stroke();
      ctx.setLineDash([]);

      // 3D Camper Van cruising smoothly
      var vanBounce = Math.sin(t * 13) * 2.5;
      ctx.save();
      ctx.translate(320 + Math.sin(t * 1.5) * 14, 218 + vanBounce);

      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 44, 86, 12, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#10B981';
      ctx.beginPath(); ctx.roundRect(-80, -10, 160, 46, [4, 4, 12, 12]); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.roundRect(-76, -50, 152, 42, [18, 18, 4, 4]); ctx.fill();

      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.roundRect(14, -42, 54, 28, [4, 12, 4, 4]); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-34, -42, 42, 26, 4); ctx.roundRect(-70, -42, 32, 26, [10, 4, 4, 4]); ctx.fill();

      // Surfboard on roof
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath(); ctx.ellipse(0, -56, 58, 7, -0.05, 0, Math.PI * 2); ctx.fill();

      // Headlight glow
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.arc(74, 8, 10, 0, Math.PI * 2); ctx.fill();

      // Spinning Wheels
      for (var wx of [-46, 46]) {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath(); ctx.arc(wx, 34, 17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath(); ctx.arc(wx, 34, 9, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.translate(wx, 34);
        ctx.rotate(t * 12);
        ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      drawCinematicOverlays('V', t);
    }
      `;

    case 'W':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawGreenHills();

      // Red & White Checkered Picnic Blanket
      ctx.save();
      ctx.beginPath(); ctx.ellipse(320, 276, 195, 44, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#F87171'; ctx.fillRect(120, 230, 400, 95);
      ctx.fillStyle = '#FFFFFF';
      for (var chx = 120; chx < 520; chx += 26) {
        for (var chy = 230; chy < 325; chy += 26) {
          if ((Math.floor(chx / 26) + Math.floor(chy / 26)) % 2 === 0) ctx.fillRect(chx, chy, 26, 26);
        }
      }
      ctx.restore();

      // Happy Child enjoying watermelon
      drawHappyChild(225, 212, 0.96, '#22C55E', '#1E293B', t, 0.65, 0.4);

      // Whole 3D Striped Watermelon
      ctx.save();
      ctx.translate(345, 224 + Math.sin(t * 2.5) * 3);
      var wmRind = ctx.createRadialGradient(-16, -16, 8, 0, 0, 46);
      wmRind.addColorStop(0, '#4ADE80'); wmRind.addColorStop(0.6, '#22C55E'); wmRind.addColorStop(1, '#14532D');
      ctx.fillStyle = wmRind;
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#052E16'; ctx.lineWidth = 4.5;
      for (var st = -2; st <= 2; st++) {
        ctx.beginPath(); ctx.moveTo(st * 13, -40); ctx.quadraticCurveTo(st * 18, 0, st * 13, 40); ctx.stroke();
      }
      ctx.restore();

      // Juicy Red Watermelon Slice Wedge bouncing cheerfully
      ctx.save();
      ctx.translate(432, 226 + Math.sin(t * 3.8) * 6);
      ctx.fillStyle = '#166534';
      ctx.beginPath(); ctx.arc(0, 0, 52, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#DCFCE7';
      ctx.beginPath(); ctx.arc(0, 0, 47, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath(); ctx.arc(0, 0, 42, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0F172A';
      for (var sc of [[-18, 18], [18, 18], [0, 28], [-9, 12], [9, 12]]) {
        ctx.beginPath(); ctx.ellipse(sc[0], sc[1], 2.8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      drawSparkles(425, 195, t);
      drawCinematicOverlays('W', t);
    }
      `;

    case 'X':
      return commonHelpers + `
    function drawLetterScene(t) {
      var xg = ctx.createRadialGradient(320, 140, 40, 320, 180, 360);
      xg.addColorStop(0, '#581C87'); xg.addColorStop(0.55, '#3B0764'); xg.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = xg;
      ctx.fillRect(-200, -120, 1040, 600);

      ctx.fillStyle = '#78350F';
      ctx.fillRect(-200, 260, 1040, 140);

      // Happy Child behind rainbow xylophone playing mallets
      drawHappyChild(320, 146, 0.88, '#F43F5E', '#451A03', t, 0.6, 0);

      ctx.save();
      ctx.translate(320, 224);

      // Wooden frame rails
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-146, -34, 292, 8);
      ctx.fillRect(-146, 26, 292, 8);

      var barColors = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899'];
      var activeBar = -1;
      if (t >= 2.3 && t < 7.1) {
        activeBar = Math.floor((t - 2.3) / 0.6) % 8;
      }

      for (var b = 0; b < 8; b++) {
        var bx = -132 + b * 34;
        var bh = 86 - b * 5.5;
        var isHit = b === activeBar;
        var yOff = isHit ? -5 : 0;

        ctx.fillStyle = barColors[b];
        ctx.beginPath(); ctx.roundRect(bx, -bh / 2 + yOff, 28, bh, 5); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(bx + 14, -bh / 2 + 8 + yOff, 2, 0, Math.PI * 2); ctx.arc(bx + 14, bh / 2 - 8 + yOff, 2, 0, Math.PI * 2); ctx.fill();

        if (isHit) {
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(bx + 14, 0, 18, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // Synchronized Mallet striking active bar
      var malX = activeBar >= 0 ? (-118 + activeBar * 34) : Math.sin(t * 4) * 55;
      var malY = activeBar >= 0 ? (-10 - Math.abs(Math.sin((t - 2.3) * 5.2)) * 26) : -32;
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(malX - 18, malY - 38); ctx.lineTo(malX, malY); ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.arc(malX, malY, 10, 0, Math.PI * 2); ctx.fill();

      ctx.restore();

      // Floating Musical Notes
      var notes = ['♪', '♫', '♩', '♬'];
      var noteCols = ['#FDE047', '#A7F3D0', '#FBCFE8', '#93C5FD'];
      ctx.font = 'bold 26px sans-serif';
      for (var ni = 0; ni < 6; ni++) {
        var np = (t * 1.1 + ni * 0.3) % 1.0;
        ctx.fillStyle = noteCols[ni % 4];
        ctx.globalAlpha = 1.0 - np * 0.75;
        ctx.fillText(notes[ni % 4], 185 + ni * 52 + Math.sin(t * 3 + ni) * 12, 185 - np * 130);
      }
      ctx.globalAlpha = 1.0;

      drawCinematicOverlays('X', t);
    }
      `;

    case 'Y':
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('snow');

      // Himalayan Snowy Mountains
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath(); ctx.moveTo(70, 270); ctx.lineTo(220, 95); ctx.lineTo(370, 270); ctx.fill();
      ctx.beginPath(); ctx.moveTo(270, 270); ctx.lineTo(430, 82); ctx.lineTo(590, 270); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(175, 148); ctx.lineTo(220, 95); ctx.lineTo(265, 148); ctx.fill();
      ctx.beginPath(); ctx.moveTo(382, 140); ctx.lineTo(430, 82); ctx.lineTo(478, 140); ctx.fill();

      // Snowy ground
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-200, 255, 1040, 160);

      // Cute Fluffy Yak walking steadily
      var yakX = 320 + Math.sin(t * 1.5) * 28;
      var yakY = 222 + Math.abs(Math.sin(t * 4)) * 4;
      ctx.fillStyle = 'rgba(100,116,139,0.25)';
      ctx.beginPath(); ctx.ellipse(yakX, 276, 56, 12, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(yakX, yakY);

      // Legs
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-32, 30, 14, 24 + Math.sin(t * 6) * 3);
      ctx.fillRect(18, 30, 14, 24 - Math.sin(t * 6) * 3);

      // Shaggy Wool Body
      var yBody = ctx.createRadialGradient(-8, 10, 8, 0, 16, 56);
      yBody.addColorStop(0, '#92400E'); yBody.addColorStop(0.65, '#78350F'); yBody.addColorStop(1, '#451A03');
      ctx.fillStyle = yBody;
      ctx.beginPath(); ctx.ellipse(0, 16, 52, 36, 0, 0, Math.PI * 2); ctx.fill();

      // Curved Horns
      ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-26, -34, 20, 1.2, 4.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(26, -34, 20, -1.0, 2.0); ctx.stroke();

      // Head
      ctx.fillStyle = '#78350F';
      ctx.beginPath(); ctx.arc(0, -16, 31, 0, Math.PI * 2); ctx.fill();

      drawCartoonEye(-11, -20, 7, '#451A03', t, 0, 0, 3.5);
      drawCartoonEye(11, -20, 7, '#451A03', t, 0, 0, 3.5);
      drawCheekBlush(-19, -8, 6);
      drawCheekBlush(19, -8, 6);
      drawCartoonMouth(0, -5, 14, 0.45, true);

      // Warm breath puff in cold mountain air
      var bp = (t * 1.3) % 1.0;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.65 - bp * 0.6) + ')';
      ctx.beginPath(); ctx.arc(22 + bp * 26, -4 - bp * 16, 5 + bp * 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Falling Snowflakes
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      for (var sn = 0; sn < 16; sn++) {
        var snx = 100 + ((sn * 36 + t * 22) % 440);
        var sny = (t * 72 + sn * 24) % 340;
        ctx.beginPath(); ctx.arc(snx, sny, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      drawCinematicOverlays('Y', t);
    }
      `;

    case 'Z':
      return commonHelpers + `
    function drawLetterScene(t) {
      var zg = ctx.createLinearGradient(0, -80, 0, 440);
      zg.addColorStop(0, '#EA580C'); zg.addColorStop(0.38, '#F59E0B'); zg.addColorStop(0.75, '#FDE047'); zg.addColorStop(1, '#84CC16');
      ctx.fillStyle = zg;
      ctx.fillRect(-200, -120, 1040, 600);
      drawSun(495, 62, 26, t);

      // Scrolling Acacia Tree
      var ax = 540 - ((t * 95) % 420);
      ctx.fillStyle = '#451A03';
      ctx.fillRect(ax, 212, 8, 52);
      ctx.beginPath(); ctx.ellipse(ax + 4, 208, 38, 11, 0, 0, Math.PI * 2); ctx.fill();

      // Savanna Grass
      ctx.fillStyle = '#65A30D';
      ctx.beginPath(); ctx.ellipse(320, 308, 280, 62, 0, 0, Math.PI * 2); ctx.fill();

      var prance = Math.abs(Math.sin(t * 7)) * 10;
      var zebraX = 320 + Math.sin(t * 1.8) * 20;
      var zebraY = 218 - prance;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.beginPath(); ctx.ellipse(zebraX, 276, 50, 13, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(zebraX, zebraY);

      // Swishing Tail
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-38, 18); ctx.quadraticCurveTo(-55, 10 + Math.sin(t * 9) * 14, -50, -4); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(-50, -4, 7, 0, Math.PI * 2); ctx.fill();

      // Galloping Legs
      var legSwing = Math.sin(t * 9) * 10;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-18 + legSwing, 42, 7, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(16 - legSwing, 42, 7, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-22 + legSwing, 49, 8, 6);
      ctx.fillRect(12 - legSwing, 49, 8, 6);

      // White Body & Black Stripes
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(0, 18, 44, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-20, 2); ctx.quadraticCurveTo(-15, 18, -14, 36);
      ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-2, 16, 0, 38);
      ctx.moveTo(8, 0); ctx.quadraticCurveTo(12, 18, 14, 36);
      ctx.stroke();

      // Head & Mohawk Mane
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(26, -18, 30, 0, Math.PI * 2); ctx.fill();
      for (var m = 0; m < 6; m++) {
        ctx.fillStyle = m % 2 === 0 ? '#0F172A' : '#FFFFFF';
        ctx.beginPath(); ctx.roundRect(6 + m * 6, -54, 5, 20, 2.5); ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(14, -44, 7, 15, -0.2, 0, Math.PI * 2); ctx.fill();

      drawCartoonEye(28, -22, 8, '#451A03', t, 0.2, 0, 3.4);
      drawCheekBlush(18, -8, 6.5);
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(46, -12, 10, 0, Math.PI * 2); ctx.fill();
      drawCartoonMouth(42, -8, 11, 0.45, true);

      ctx.restore();

      // Dust puffs under hooves
      var dustP = (t * 6) % 1.0;
      ctx.fillStyle = 'rgba(254, 240, 138, ' + (0.5 - dustP * 0.45) + ')';
      ctx.beginPath();
      ctx.arc(zebraX - 18 - dustP * 14, 268 - dustP * 6, 5 + dustP * 7, 0, Math.PI * 2);
      ctx.fill();

      drawCinematicOverlays('Z', t);
    }
      `;

    default:
      return commonHelpers + `
    function drawLetterScene(t) {
      drawSky('day');
      drawSun(495, 62, 26, t);
      drawGreenHills();
      drawCinematicOverlays(currentLetter, t);
    }
      `;
  }
};
