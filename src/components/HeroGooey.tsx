"use client";

import React, { JSX, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Replace with public asset in production
const heroImageSrc = "/images/hero-img.jpg";

/* -----------------------------------------------------
      VERTEX SHADER
----------------------------------------------------- */
const VERT_SRC = `
precision mediump float;
attribute vec2 a_position;
varying vec2 vUv;
void main() {
  vUv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

/* -----------------------------------------------------
      FRAGMENT SHADER  (Updated with droplet FIX)
----------------------------------------------------- */
const FRAG_SRC = `
precision mediump float;

varying vec2 vUv;
uniform vec2 u_resolution;
uniform float u_scroll_progr;
uniform float u_col_width;
uniform float u_seed;
uniform float u_scale;
uniform float u_time;
uniform float u_speed;
uniform float u_opacity;
uniform vec3 u_color;

// ==== Noise helpers ====
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m*m;
    m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
}

float get_l(vec2 v) { return 1. - clamp(0., 1., length(v)); }
float rand(float n) { return fract(sin(n) * 43758.5453123); }

void main() {

    // -----------------------------------------------------
    // 🔥 FIX: Make the droplet fit FULL SCREEN WIDTH
    // -----------------------------------------------------
    float aspect = u_resolution.x / u_resolution.y;

    vec2 uv = vUv;
    uv.x = (uv.x - 0.5) * aspect + 0.5;  // Normalize by aspect ratio
    uv.x *= (0.001 * u_scale * u_resolution.y);  // scale using height, not width

    float speed = 0.001 * u_speed;

    vec2 noise_uv = uv * 5.0;
    noise_uv.y *= (0.25 * 0.001 * u_scale * u_resolution.y);
    noise_uv += vec2(0., u_time * 1.5 * speed);

    float shape = snoise(noise_uv);
    shape = clamp(0.5 + 0.5 * shape, 0., 1.);
    shape *= pow(0.5 * uv.y + 0.7 + pow(u_scroll_progr, 2.) +
                (0.4 * u_scroll_progr * (1. - pow(vUv.x - 0.2, 2.))), 10.);
    shape = clamp(shape, 0., 1.);

    float dots = 0.;
    float bars = 0.;
    float light = 0.;

    const int num_col = 9;

    for (int i = 0; i < num_col; i++) {

        vec2 col_uv = vUv;
        float start_time_offset = rand(100. * (float(i) + u_seed));
        float c_t = fract(u_time * speed + start_time_offset);
        float drop_time = .2 + .6 * rand(10. * (float(i) + u_seed));

        float before_drop_normal = c_t / drop_time;
        float before_drop_t = pow(before_drop_normal, .4) * drop_time;
        float after_drop_normal = max(0., c_t - drop_time) / (1. - drop_time);

        float dot_t = step(c_t, drop_time) 
                      * pow(before_drop_normal, .4)
                      + step(drop_time, c_t) 
                      * (0.3 * pow(after_drop_normal, 2.));

        col_uv.y += (1. + 3. * rand(15. * float(i))) * u_scroll_progr;
        col_uv.x *= (u_resolution.x / u_resolution.y);
        col_uv *= (7. * 0.001 * u_scale * u_resolution.y);
        col_uv.x += (u_col_width * (.5 * float(num_col) - float(i)));

        vec2 dot_uv = col_uv;
        dot_uv.y += 4. * (before_drop_t - .5);

        float dot = pow(get_l(dot_uv), 4.);
        dot *= dot_t;
        dot *= step(.5, drop_time);
        dots += dot;
    }

    shape += dots;
    shape = clamp(shape, 0., 1.);

    float gooey = smoothstep(.48, .5, shape);
    gooey -= .1 * smoothstep(.5, .6, shape);

    vec3 color = u_color;
    color *= gooey;

    gl_FragColor = vec4(color, gooey * u_opacity);
}
`;

/* -----------------------------------------------------
      COMPONENT
----------------------------------------------------- */
export default function HeroGooey(): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const container = containerRef.current!;
    const gl = canvas.getContext("webgl") as WebGLRenderingContext;
    if (!gl) {
      console.error("WebGL not supported");
      return;
    }

    if (!gl) return;

    const DPR = Math.min(window.devicePixelRatio, 2);

    function createShader(type: number, src: string) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }

    const vs = createShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = createShader(gl.FRAGMENT_SHADER, FRAG_SRC);

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const verts = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // uniforms
    const uRes = gl.getUniformLocation(prog, "u_resolution");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uScroll = gl.getUniformLocation(prog, "u_scroll_progr");
    const uColor = gl.getUniformLocation(prog, "u_color");
    const uScale = gl.getUniformLocation(prog, "u_scale");
    const uOpacity = gl.getUniformLocation(prog, "u_opacity");

    gl.uniform3f(uColor, 0.20, 0.65, 0.18);
    gl.uniform1f(uScale, 0.25);
    gl.uniform1f(uOpacity, 1.0);

    function resize() {
      const w = container.clientWidth * DPR;
      const h = container.clientHeight * DPR;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    }
    resize();

    let raf = 0;
    function draw(t: number) {
      gl.uniform1f(uTime, t * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => gl.uniform1f(uScroll, self.progress),
    });

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden"
    >
      {/* BACKGROUND CANVAS */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* HERO CONTENT */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-12">

          <div className="flex-1 text-black/70 drop-shadow-xl">
            <h1 className="hero-title text-5xl md:text-7xl font-extrabold leading-tight text-black/70drop-shadow-[0_5px_20px_rgba(0,0,0,0.45)]">
              Empowering Tech Excellence
            </h1>
            <p className="hero-subtitle mt-6 text-xl text-black/70 max-w-xl">
              Innovative digital solutions to help your business grow, scale, and succeed.
            </p>
            <a className="hero-btn mt-8 inline-block bg-white/20 backdrop-blur-xl px-6 py-3 rounded-full border text-black/70 border-b-black hover:bg-white/30 transition">
              Get Started
            </a>
          </div>

          <div className="flex-1 flex justify-center">
            <img
              src={heroImageSrc}
              className="hero-img w-full max-w-md rounded-3xl shadow-2xl"
            />
          </div>

        </div>
      </div>
    </section>
  );
}
