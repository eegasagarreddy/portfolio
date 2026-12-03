(function () {
  // Three.js WebGL Particle & Wireframe Torus Field (for pages with #t3dWebgl)
  var canvas = document.getElementById('t3dWebgl');
  if (canvas && window.THREE) {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 18;

    var count = 240;
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 34;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 24 - 6;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({ color: 0x2dd4bf, size: 0.09, transparent: true, opacity: 0.72 });
    var points = new THREE.Points(geo, mat);
    scene.add(points);

    var torusGeo = new THREE.TorusGeometry(6.5, 0.03, 12, 90);
    var torusMat = new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.18 });
    var torus = new THREE.Mesh(torusGeo, torusMat);
    torus.position.z = -5;
    scene.add(torus);

    window.addEventListener('resize', function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    (function animateWebGL(t) {
      requestAnimationFrame(animateWebGL);
      points.rotation.y = t * 0.00008;
      points.rotation.x = Math.sin(t * 0.00015) * 0.08;
      torus.rotation.x = t * 0.00022;
      torus.rotation.y = t * 0.00016;
      renderer.render(scene, camera);
    })(0);
  }

  // 6-Plane 3D Hero Stage Rig (index.html or home.html)
  var stageWrap = document.getElementById('t3dStageWrap') || document.getElementById('layeredStageWrapper');
  var rig = document.getElementById('t3dRig') || document.getElementById('layeredStage');
  var planes = document.querySelectorAll('[data-depth]');
  var explodeBtn = document.getElementById('explodeLayersBtn');
  var depthSlider = document.getElementById('depthSlider');
  var depthValue = document.getElementById('depthValue');
  var telemetry = document.getElementById('t3dTelemetryReadout');
  var reelBtn = document.getElementById('t3dReelBtn');

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isExploded = false;
  var depthMult = depthSlider ? parseInt(depthSlider.value, 10) / 100 : 0.65;
  var targetRx = 0, targetRy = 0, currRx = 0, currRy = 0, hovering = false;

  function applyPlanes() {
    var zFac = isExploded ? (1.2 + depthMult * 1.4) : (0.45 + depthMult * 1.15);
    planes.forEach(function (el) {
      var bz = parseFloat(el.getAttribute('data-depth') || '0');
      var z = reducedMotion ? 0 : Math.round(bz * zFac);
      el.style.transform = 'translateZ(' + z + 'px)';
    });
  }

  if (stageWrap && rig && !reducedMotion) {
    stageWrap.addEventListener('pointermove', function (e) {
      hovering = true;
      var r = stageWrap.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      targetRx = -ny * 13;
      targetRy = nx * 16;
      var spot = document.getElementById('t3dSpotlight');
      if (spot) {
        spot.style.background = 'radial-gradient(640px circle at ' + (e.clientX - r.left) + 'px ' + (e.clientY - r.top) + 'px, rgba(45,212,191,0.28), transparent 70%)';
      }
    });
    stageWrap.addEventListener('pointerleave', function () { hovering = false; });

    (function tick3D(now) {
      if (!document.body.classList.contains('t3d-exploded') && !isExploded) {
        if (!hovering) {
          targetRx = Math.sin(now * 0.0008) * 3.2;
          targetRy = Math.cos(now * 0.0006) * 4.8;
        }
        currRx += (targetRx - currRx) * 0.08;
        currRy += (targetRy - currRy) * 0.08;
        rig.style.transform = 'rotateX(' + currRx.toFixed(2) + 'deg) rotateY(' + currRy.toFixed(2) + 'deg)';
        if (telemetry) {
          telemetry.textContent = 'RX ' + currRx.toFixed(1) + '° · RY ' + currRy.toFixed(1) + '°';
        }
      }
      requestAnimationFrame(tick3D);
    })(0);
  }

  if (explodeBtn) {
    explodeBtn.addEventListener('click', function () {
      isExploded = !isExploded;
      document.body.classList.toggle('t3d-exploded', isExploded);
      explodeBtn.setAttribute('aria-pressed', String(isExploded));
      explodeBtn.textContent = isExploded ? 'Collapse 3D' : 'Explode 3D Layers';
      if (isExploded && depthSlider && parseInt(depthSlider.value, 10) < 75) {
        depthSlider.value = '85';
        depthMult = 0.85;
        if (depthValue) depthValue.textContent = '85%';
      }
      if (!isExploded && rig) rig.style.transform = 'rotateX(0deg) rotateY(0deg)';
      applyPlanes();
    });
  }

  if (depthSlider) {
    depthSlider.addEventListener('input', function (e) {
      var v = parseInt(e.target.value, 10);
      depthMult = v / 100;
      if (depthValue) depthValue.textContent = v + '%';
      applyPlanes();
    });
  }

  if (reelBtn && explodeBtn) {
    var reelTimer = null;
    reelBtn.addEventListener('click', function () {
      if (reelTimer) {
        clearInterval(reelTimer);
        reelTimer = null;
        reelBtn.textContent = 'Play 3D Reel';
        return;
      }
      reelBtn.textContent = 'Stop Reel';
      explodeBtn.click();
      reelTimer = setInterval(function () { explodeBtn.click(); }, 2800);
    });
  }

  applyPlanes();

  // Interactive 3D Tilt on Subpage Cards
  if (!reducedMotion) {
    var tiltSelectors = '.overview-card, .feature-project, .project-card, .education-focus-card, .education-credential-card, .about-interest-card';
    document.querySelectorAll(tiltSelectors).forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg) translateY(-4px)';
        card.style.boxShadow = '0 22px 44px rgba(13, 20, 45, 0.14)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
        card.style.boxShadow = '';
      });
    });
  }
})();
