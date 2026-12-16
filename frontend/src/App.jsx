import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown, Database, SlidersHorizontal, Cpu, TrendingUp, Wallet, CalendarClock,
  DoorOpen, Users, MapPin, ShieldCheck, Zap, Layers, Brain,
} from 'lucide-react';
import Header from './components/Header.jsx';
import PredictionForm from './components/PredictionForm.jsx';
import ResultCard from './components/ResultCard.jsx';
import './App.css';

/* ---------------------------------------------------------------- 3D HOUSE */
function HouseScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a1030, 0.03);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(8, 4.6, 10.5);
    camera.lookAt(0, 1.6, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      mount.classList.add('scene--fallback');
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    /* lights */
    scene.add(new THREE.AmbientLight(0x6a7bff, 0.55));
    const moon = new THREE.DirectionalLight(0xa9bcff, 1.8);
    moon.position.set(6, 10, 6);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
    scene.add(moon);
    const rim = new THREE.PointLight(0x8b5cf6, 60, 24);
    rim.position.set(-7, 4, -5);
    scene.add(rim);
    const blueFill = new THREE.PointLight(0x2f8cff, 40, 22);
    blueFill.position.set(6, 1, 6);
    scene.add(blueFill);

    /* materials */
    const wall = new THREE.MeshStandardMaterial({ color: 0xe9edfb, roughness: 0.55, metalness: 0.05 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a1f45, roughness: 0.4, metalness: 0.35 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x9a6036, roughness: 0.6 });
    const glowWarm = new THREE.MeshStandardMaterial({ color: 0x2a1a05, emissive: 0xffc46b, emissiveIntensity: 2.2, roughness: 0.2 });
    const glowCool = new THREE.MeshStandardMaterial({ color: 0x0a1a33, emissive: 0x5cc8ff, emissiveIntensity: 1.6, roughness: 0.2 });
    const pool = new THREE.MeshStandardMaterial({ color: 0x0a2a44, emissive: 0x1fb6ff, emissiveIntensity: 1.4, roughness: 0.1 });
    const leaf = new THREE.MeshStandardMaterial({ color: 0x1d6b57, roughness: 0.8, emissive: 0x06251d, emissiveIntensity: 0.6 });
    const ground = new THREE.MeshStandardMaterial({ color: 0x0d1438, roughness: 0.9, metalness: 0.2 });

    const house = new THREE.Group();
    const add = (geo, mat, x, y, z, shadow = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = true;
      house.add(m);
      return m;
    };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

    /* architecture */
    add(box(4.6, 1.7, 3.2), wall, 0, 0.95, 0);           // ground floor
    add(box(3.2, 1.5, 2.7), dark, 0.7, 2.55, 0.1);        // upper volume
    add(box(5.0, 0.16, 3.6), dark, 0, 1.88, 0);           // floor slab overhang
    add(box(3.6, 0.16, 3.1), wall, 0.7, 3.38, 0.1);       // roof slab
    add(box(0.12, 1.7, 0.12), dark, -2.3, 0.95, 1.55);    // porch column
    add(box(1.6, 0.1, 1.1), dark, -1.5, 1.72, 2.1);       // porch canopy
    add(box(1.6, 0.04, 1.2), wood, -1.5, 0.12, 2.15);     // deck

    /* windows */
    add(box(2.0, 1.05, 0.06), glowWarm, -0.6, 1.0, 1.62);          // living room
    add(box(0.8, 1.35, 0.06), wood, 1.5, 0.82, 1.62);              // door
    add(box(2.4, 0.9, 0.06), glowCool, 0.7, 2.55, 1.48);           // upper glass
    add(box(0.06, 1.0, 1.7), glowWarm, 2.32, 1.0, 0);              // side window
    add(box(0.06, 0.8, 1.6), glowCool, 2.32, 2.55, 0.1);           // side upper

    /* pool & garden */
    add(box(2.2, 0.05, 1.4), pool, 3.3, 0.06, 1.7, false);
    [[-3.3, 1.9], [3.8, -2.0], [-3.6, -1.4]].forEach(([x, z], i) => {
      add(new THREE.CylinderGeometry(0.07, 0.1, 0.8, 8), wood, x, 0.4, z);
      add(new THREE.ConeGeometry(0.55 + i * 0.05, 1.5, 10), leaf, x, 1.45, z);
    });

    /* interior glows */
    const lightA = new THREE.PointLight(0xffb86b, 14, 7);
    lightA.position.set(-0.6, 1.0, 2.6);
    const lightB = new THREE.PointLight(0x5cc8ff, 9, 6);
    lightB.position.set(0.7, 2.6, 2.3);
    house.add(lightA, lightB);

    /* platform + glowing ring */
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.35, 64), ground);
    platform.position.y = -0.18;
    platform.receiveShadow = true;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.8, 0.045, 16, 128),
      new THREE.MeshBasicMaterial({ color: 0x38d5ff })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.05;
    house.add(platform, ring);

    const rig = new THREE.Group();
    rig.add(house);
    scene.add(rig);

    /* particles */
    const COUNT = 260;
    const pos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = Math.random() * 11 - 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x8fd8ff, size: 0.07, transparent: true, opacity: 0.8,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    /* sizing */
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.position.z = w < 520 ? 14 : 10.5;
      camera.updateProjectionMatrix();
      if (reduce) renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    /* parallax */
    const mouse = { x: 0, y: 0 };
    const onMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);

    /* loop */
    let raf;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      house.position.y = 0.45 + Math.sin(t * 0.9) * 0.28;            // floating
      rig.rotation.y += (-0.5 + Math.sin(t * 0.25) * 0.28 + mouse.x * 0.35 - rig.rotation.y) * 0.04;
      rig.rotation.x += (mouse.y * 0.06 - rig.rotation.x) * 0.04;
      ring.material.color.setHSL(0.52 + Math.sin(t * 0.6) * 0.06, 1, 0.6);
      lightA.intensity = 14 + Math.sin(t * 2.1) * 1.5;
      particles.rotation.y = t * 0.02;
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        arr[i * 3 + 1] += 0.004;
        if (arr[i * 3 + 1] > 9) arr[i * 3 + 1] = -2;
      }
      pGeo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };
    if (!reduce) animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="scene" ref={mountRef} role="img" aria-label="Animated 3D modern house floating above a glowing platform" />;
}

/* ------------------------------------------------------------------- DATA */
const STEPS = [
  { n: '01', icon: SlidersHorizontal, title: 'Enter district data', text: 'Provide the 8 census-based features describing a California district.' },
  { n: '02', icon: Cpu, title: 'Model inference', text: 'Your inputs are sent securely to the FastAPI backend running the trained ML model.' },
  { n: '03', icon: TrendingUp, title: 'Get your estimate', text: 'The model returns the predicted median house value, shown in US dollars.' },
];

const WORKFLOW = [
  { icon: Database, title: 'California Housing Data', text: 'Census block-group records with 8 numerical features and a median house value target.' },
  { icon: Layers, title: 'Preprocessing', text: 'Cleaning and preparing features so the model receives consistent, well-formed inputs.' },
  { icon: Brain, title: 'Model Training', text: 'A regression model learns the relationship between district features and house value.' },
  { icon: Zap, title: 'Serving via FastAPI', text: 'The saved model is loaded by the backend and exposed through a /predict endpoint.' },
];

const FEATURES = [
  { icon: Wallet, name: 'MedInc', text: 'Median income of the district — typically the strongest driver of house value.' },
  { icon: CalendarClock, name: 'HouseAge', text: 'Median age of homes, a proxy for neighborhood maturity and condition.' },
  { icon: DoorOpen, name: 'AveRooms / AveBedrms', text: 'Average rooms and bedrooms per household, describing typical home size.' },
  { icon: Users, name: 'Population / AveOccup', text: 'District population and average household size, describing density.' },
  { icon: MapPin, name: 'Latitude / Longitude', text: 'Geographic position — coastal and urban areas tend to be more expensive.' },
];

/* -------------------------------------------------------------------- APP */
export default function App() {
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [result]);

  const scrollToForm = () => document.getElementById('predict')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="app">
      <Header />

      {/* HERO */}
      <section id="home" className="hero">
        <div className="hero__bg" aria-hidden="true">
          <span className="cloud cloud--1" />
          <span className="cloud cloud--2" />
          <span className="cloud cloud--3" />
          <span className="orb orb--1" />
          <span className="orb orb--2" />
        </div>
        <div className="container hero__grid">
          <div className="hero__copy">
            <span className="pill"><ShieldCheck size={16} /> Machine-Learning Powered</span>
            <h1>
              Discover the True Value of <span className="grad-text">Every Home.</span>
            </h1>
            <p className="hero__sub">Intelligent property value estimation powered by Machine Learning.</p>
            <div className="hero__actions">
              <button className="btn-primary" onClick={scrollToForm}>
                Explore Prediction <ArrowDown size={18} />
              </button>
              <a className="btn-ghost" href="#how" onClick={(e) => { e.preventDefault(); document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' }); }}>
                How it works
              </a>
            </div>
            <ul className="hero__stats">
              <li><b>8</b><span>input features</span></li>
              <li><b>20K+</b><span>training districts</span></li>
              <li><b>Live</b><span>FastAPI inference</span></li>
            </ul>
          </div>
          <div className="hero__visual">
            <HouseScene />
          </div>
        </div>
      </section>

      {/* PREDICT */}
      <section id="predict" className="section">
        <div className="container container--narrow">
          <div className="section__head">
            <span className="eyebrow">Predict</span>
            <h2>Estimate a district's median house value</h2>
            <p>Fill in the 8 features below and let the model do the rest.</p>
          </div>
          <PredictionForm onResult={setResult} />
          {result && (
            <div ref={resultRef} className="result-wrap">
              <ResultCard result={result} />
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="section">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">How it works</span>
            <h2>From inputs to insight in three steps</h2>
          </div>
          <div className="grid grid--3">
            {STEPS.map(({ n, icon: Icon, title, text }) => (
              <div className="card" key={n}>
                <span className="card__num">{n}</span>
                <div className="card__icon"><Icon size={24} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ML WORKFLOW */}
      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">Machine Learning workflow</span>
            <h2>Behind the prediction</h2>
          </div>
          <div className="timeline">
            {WORKFLOW.map(({ icon: Icon, title, text }, i) => (
              <div className="timeline__item" key={title}>
                <div className="timeline__dot"><Icon size={20} /></div>
                <div className="card">
                  <small>Stage {i + 1}</small>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">Features</span>
            <h2>What the model looks at</h2>
          </div>
          <div className="grid grid--3">
            {FEATURES.map(({ icon: Icon, name, text }) => (
              <div className="card card--feature" key={name}>
                <div className="card__icon"><Icon size={22} /></div>
                <h3>{name}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="section">
        <div className="container container--narrow">
          <div className="about">
            <span className="eyebrow">About the project</span>
            <h2>A full-stack ML application</h2>
            <p>
              HousePrice AI is a full-stack machine-learning project: a React interface connected to a FastAPI
              backend that serves a trained regression model. It is trained on the California Housing dataset, so
              every estimate describes the <b>median house value of a California district</b>, not the market price
              of a specific property.
            </p>
            <p>
              Results come directly from the model through the API. Nothing on this site is simulated or invented.
            </p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer__inner">
          <span className="footer__brand">HousePrice<b> AI</b></span>
          <p>Built with React, Three.js, FastAPI and scikit-learn-style ML. Estimates are district-level and for educational purposes.</p>
          <small>© {new Date().getFullYear()} HousePrice AI</small>
        </div>
      </footer>
    </div>
  );
}