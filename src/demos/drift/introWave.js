const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const fragment = `
precision highp float;
uniform vec2 resolution;
uniform float progress;
uniform float time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amp * noise(p);
    p = p * 2.03 + 11.7;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 p = vec2(uv.x * resolution.x / resolution.y, uv.y);
  vec2 wind = vec2(time * 0.9, time * 0.08);

  // Ruido estirado en horizontal: rafagas de viento sobre el agua
  float warp = fbm(p * 2.2 + wind);
  float n = fbm(p * vec2(1.6, 4.5) + wind + warp * 1.4);
  float swell = sin(uv.y * 7.0 + time * 2.0 + warp * 4.0) * 0.04;

  // Valores bajos se revelan primero (de derecha a izquierda)
  float field = (1.0 - uv.x) * 0.65 + n * 0.6 + swell;
  float front = mix(-0.15, 1.4, progress);
  float alpha = smoothstep(front - 0.12, front + 0.12, field);
  float life = smoothstep(0.0, 0.1, progress) * (1.0 - smoothstep(0.85, 1.0, progress));

  // Espuma en el borde y gotas que salen despedidas
  float dist = field - front;
  float detail = fbm(p * vec2(9.0, 22.0) + wind * 4.0);
  float foam = exp(-pow(dist / 0.055, 2.0)) * smoothstep(0.3, 0.75, detail);
  float drops = smoothstep(0.78, 0.92, noise(p * vec2(45.0, 130.0) + wind * 38.0))
              * exp(-pow(dist / 0.17, 2.0));
  float spray = clamp(foam + drops, 0.0, 1.0) * life;

  // Fondo verde con textura de agua
  vec3 green = vec3(0.263, 0.604, 0.569);
  vec3 water = green + (warp - 0.5) * 0.16 + (n - 0.5) * 0.10;

  // Luz calida del atardecer en la cresta
  vec3 foamColor = mix(vec3(1.0, 0.76, 0.42), vec3(1.0, 0.95, 0.85), detail);

  float outAlpha = spray + alpha * (1.0 - spray);
  vec3 color = foamColor * spray + water * alpha * (1.0 - spray);
  gl_FragColor = vec4(color, outAlpha);
}
`

export function createIntroWave(canvas) {
  const gl = canvas.getContext('webgl')
  if (!gl) return null

  const compile = (type, source) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader))
    }
    return shader
  }

  const program = gl.createProgram()
  const vs = compile(gl.VERTEX_SHADER, vertex)
  const fs = compile(gl.FRAGMENT_SHADER, fragment)
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const resolution = gl.getUniformLocation(program, 'resolution')
  const progressLocation = gl.getUniformLocation(program, 'progress')
  const timeLocation = gl.getUniformLocation(program, 'time')

  return {
    render(progress, time) {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform2f(resolution, width, height)
      gl.uniform1f(progressLocation, progress)
      gl.uniform1f(timeLocation, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    },
  }
}