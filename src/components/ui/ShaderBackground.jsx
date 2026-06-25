import { useEffect, useRef } from 'react'

const vertexShader = `
  attribute vec2 position;
  varying vec2 v_texCoord;
  void main() {
    v_texCoord = position * 0.5 + 0.5;
    v_texCoord.y = 1.0 - v_texCoord.y;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const fragmentDefault = `
  precision highp float;
  varying vec2 v_texCoord;
  uniform float u_time;
  uniform float u_opacity;

  void main() {
    vec2 uv = v_texCoord;
    vec3 color1 = vec3(0.957, 0.447, 0.714);
    vec3 color2 = vec3(0.659, 0.333, 0.969);
    vec3 color3 = vec3(1.0, 0.949, 0.973);
    float noise = sin(uv.x * 3.0 + u_time * 0.5) * cos(uv.y * 3.0 + u_time * 0.5);
    float mixVal = smoothstep(-0.5, 0.5, noise + sin(u_time * 0.2));
    vec3 finalColor = mix(color1, color2, uv.y + noise * 0.2);
    finalColor = mix(finalColor, color3, mixVal * 0.3);
    gl_FragColor = vec4(finalColor, u_opacity);
  }
`

const fragmentDark = `
  precision highp float;
  varying vec2 v_texCoord;
  uniform float u_time;
  uniform float u_opacity;

  void main() {
    vec2 uv = v_texCoord;
    vec3 color1 = vec3(0.45, 0.12, 0.32);
    vec3 color2 = vec3(0.22, 0.08, 0.38);
    vec3 color3 = vec3(0.06, 0.04, 0.12);
    float noise = sin(uv.x * 2.5 + u_time * 0.35) * cos(uv.y * 2.5 + u_time * 0.35);
    float mixVal = smoothstep(-0.5, 0.5, noise + sin(u_time * 0.15));
    vec3 finalColor = mix(color1, color2, uv.y + noise * 0.15);
    finalColor = mix(finalColor, color3, mixVal * 0.55);
    gl_FragColor = vec4(finalColor, u_opacity);
  }
`

const ShaderBackground = ({ opacity = 0.15, variant = 'default', className = '' }) => {
  const canvasRef = useRef(null)
  const frameRef = useRef(null)
  const isDark = variant === 'dark' || variant === 'admin'
  const shaderOpacity = isDark ? opacity * 0.65 : opacity

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl')
    if (!gl) return

    const createShader = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return shader
    }

    const fragmentSource = isDark ? fragmentDark : fragmentDefault
    const program = gl.createProgram()
    gl.attachShader(program, createShader(gl.VERTEX_SHADER, vertexShader))
    gl.attachShader(program, createShader(gl.FRAGMENT_SHADER, fragmentSource))
    gl.linkProgram(program)
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const pos = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

    const timeLoc = gl.getUniformLocation(program, 'u_time')
    const opacityLoc = gl.getUniformLocation(program, 'u_opacity')

    const render = (time) => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(timeLoc, time * 0.001)
      gl.uniform1f(opacityLoc, shaderOpacity)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      frameRef.current = requestAnimationFrame(render)
    }

    frameRef.current = requestAnimationFrame(render)

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [isDark, shaderOpacity])

  return (
    <>
      <div
        className={`fixed inset-0 -z-20 ${isDark ? 'bg-[#07050c]' : 'bg-background'}`}
        aria-hidden
      />
      <canvas
        ref={canvasRef}
        className={`fixed inset-0 -z-10 pointer-events-none w-full h-full ${className}`}
        aria-hidden
      />
      {isDark && (
        <div className="fixed inset-0 -z-[5] pointer-events-none bg-black/60" aria-hidden />
      )}
    </>
  )
}

export default ShaderBackground
