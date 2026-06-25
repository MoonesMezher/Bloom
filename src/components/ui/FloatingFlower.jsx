export const FloatingFlower = ({ className = '', size = 40 }) => (
  <div className={className} style={{ width: size, height: size }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
      {[0, 72, 144, 216, 288].map((deg, i) => (
        <ellipse
          key={deg}
          cx="50"
          cy="28"
          rx="14"
          ry="22"
          fill={i % 2 === 0 ? '#f472b6' : '#c084fc'}
          opacity="0.85"
          transform={`rotate(${deg} 50 50)`}
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`${deg} 50 50`}
            to={`${deg + 360} 50 50`}
            dur={`${10 + i * 2}s`}
            repeatCount="indefinite"
          />
        </ellipse>
      ))}
      <circle cx="50" cy="50" r="10" fill="#fdf2f8">
        <animate attributeName="r" values="10;11;10" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="50" cy="50" r="4" fill="#e11d8f" opacity="0.6" />
    </svg>
  </div>
)
