export function OrganicBackground({ variant = 'orange' }: { variant?: 'orange' | 'black' }) {
  const isOrange = variant === 'orange';
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Large organic blob */}
      <div
        className={`absolute -top-20 -right-20 w-96 h-96 rounded-full blur-3xl opacity-30 ${
          isOrange ? 'bg-orange-600' : 'bg-orange-500'
        }`}
        style={{
          clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
        }}
      />
      
      {/* Medium blob */}
      <div
        className={`absolute bottom-20 left-10 w-64 h-64 rounded-full blur-2xl opacity-20 ${
          isOrange ? 'bg-orange-700' : 'bg-black'
        }`}
        style={{
          clipPath: 'circle(50% at 50% 50%)',
        }}
      />
      
      {/* Small decorative elements */}
      <div
        className={`absolute top-1/3 right-1/4 w-32 h-32 rounded-full blur-xl opacity-25 ${
          isOrange ? 'bg-orange-500' : 'bg-orange-600'
        }`}
      />
      
      {/* Abstract shapes */}
      <svg
        className="absolute top-0 right-0 w-full h-full opacity-10"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="goo"
            />
          </filter>
        </defs>
        <g filter="url(#goo)">
          <circle cx="80%" cy="20%" r="80" fill={isOrange ? '#ea580c' : '#000000'} />
          <circle cx="85%" cy="25%" r="60" fill={isOrange ? '#ea580c' : '#000000'} />
          <circle cx="75%" cy="15%" r="50" fill={isOrange ? '#ea580c' : '#000000'} />
        </g>
      </svg>
    </div>
  );
}
