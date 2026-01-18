"use client";
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db';

interface Shape {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  gradient: string;
  scaleX: number;
  scaleY: number;
}

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { isLoading: authLoading, user, error: authError } = db.useAuth();
  
  const [shapes, setShapes] = useState<Shape[]>([]);
  const animationFrameRef = useRef<number>();

  // Initialize shapes
  useEffect(() => {
    const initialShapes: Shape[] = [
      { id: 1, x: 10, y: 10, vx: 0.3, vy: 0.2, size: 300, gradient: 'linear-gradient(135deg, #ff6b6b, #ff8e53)', scaleX: 1, scaleY: 1 },
      { id: 2, x: 70, y: 70, vx: -0.25, vy: 0.3, size: 200, gradient: 'linear-gradient(135deg, #ff8e53, #ff6b6b)', scaleX: 1, scaleY: 1 },
      { id: 3, x: 85, y: 40, vx: 0.2, vy: -0.25, size: 250, gradient: 'linear-gradient(135deg, #ff6b6b, #ee5a6f)', scaleX: 1, scaleY: 1 },
      { id: 4, x: 60, y: 20, vx: -0.3, vy: 0.2, size: 180, gradient: 'linear-gradient(135deg, #ff8e53, #ee5a6f)', scaleX: 1, scaleY: 1 },
      { id: 5, x: 20, y: 60, vx: 0.25, vy: -0.3, size: 220, gradient: 'linear-gradient(135deg, #ee5a6f, #ff6b6b)', scaleX: 1, scaleY: 1 },
      { id: 6, x: 50, y: 80, vx: -0.2, vy: -0.25, size: 160, gradient: 'linear-gradient(135deg, #ff6b6b, #ff8e53)', scaleX: 1, scaleY: 1 },
      { id: 7, x: 5, y: 85, vx: 0.28, vy: 0.22, size: 190, gradient: 'linear-gradient(135deg, #ff8e53, #ff6b6b)', scaleX: 1, scaleY: 1 },
    ];
    setShapes(initialShapes);
  }, []);

  // Animation loop for bouncing shapes
  useEffect(() => {
    if (shapes.length === 0) return;

    const animate = () => {
      setShapes(prevShapes => {
        const newShapes = prevShapes.map(shape => ({
          ...shape,
          x: shape.x + shape.vx,
          y: shape.y + shape.vy,
        }));

        // Gradually return scale to normal (elastic bounce back)
        newShapes.forEach(shape => {
          const elasticity = 0.15;
          shape.scaleX += (1 - shape.scaleX) * elasticity;
          shape.scaleY += (1 - shape.scaleY) * elasticity;
          
          // Clamp close to 1
          if (Math.abs(shape.scaleX - 1) < 0.001) shape.scaleX = 1;
          if (Math.abs(shape.scaleY - 1) < 0.001) shape.scaleY = 1;
        });

        // Check wall collisions and bounce
        newShapes.forEach(shape => {
          if (shape.x <= 0 || shape.x >= 100) {
            shape.vx = -shape.vx;
            shape.x = shape.x <= 0 ? 0 : 100;
            // Squish on wall impact
            shape.scaleX = 0.7;
            shape.scaleY = 1.3;
          }
          if (shape.y <= 0 || shape.y >= 100) {
            shape.vy = -shape.vy;
            shape.y = shape.y <= 0 ? 0 : 100;
            // Squish on wall impact
            shape.scaleX = 1.3;
            shape.scaleY = 0.7;
          }
        });

        // Check collisions between shapes
        for (let i = 0; i < newShapes.length; i++) {
          for (let j = i + 1; j < newShapes.length; j++) {
            const s1 = newShapes[i];
            const s2 = newShapes[j];
            
            const dx = s2.x - s1.x;
            const dy = s2.y - s1.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const minDistance = ((s1.size + s2.size) / 2) / 10; // Approximate collision distance
            
            if (distance < minDistance) {
              // Calculate impact strength
              const impactStrength = Math.min(Math.abs(s1.vx - s2.vx) + Math.abs(s1.vy - s2.vy), 1);
              
              // Simple elastic collision
              const angle = Math.atan2(dy, dx);
              const sin = Math.sin(angle);
              const cos = Math.cos(angle);
              
              // Rotate velocities
              const vx1 = s1.vx * cos + s1.vy * sin;
              const vy1 = s1.vy * cos - s1.vx * sin;
              const vx2 = s2.vx * cos + s2.vy * sin;
              const vy2 = s2.vy * cos - s2.vx * sin;
              
              // Swap velocities (elastic collision)
              const tempVx = vx1;
              const newVx1 = vx2;
              const newVx2 = tempVx;
              
              // Rotate back
              s1.vx = newVx1 * cos - vy1 * sin;
              s1.vy = vy1 * cos + newVx1 * sin;
              s2.vx = newVx2 * cos - vy2 * sin;
              s2.vy = vy2 * cos + newVx2 * sin;
              
              // Apply squish effect based on collision angle and impact strength
              const squishFactor = 0.3 + (impactStrength * 0.4); // 0.3 to 0.7
              const stretchFactor = 1 + squishFactor;
              
              // Squish along collision axis, stretch perpendicular
              const absAngle = Math.abs(angle);
              const isHorizontal = absAngle < Math.PI / 4 || absAngle > (3 * Math.PI) / 4;
              
              if (isHorizontal) {
                s1.scaleX = 1 - squishFactor;
                s1.scaleY = stretchFactor;
                s2.scaleX = 1 - squishFactor;
                s2.scaleY = stretchFactor;
              } else {
                s1.scaleX = stretchFactor;
                s1.scaleY = 1 - squishFactor;
                s2.scaleX = stretchFactor;
                s2.scaleY = 1 - squishFactor;
              }
              
              // Separate shapes to prevent sticking
              const overlap = minDistance - distance;
              const separateX = (overlap / 2) * cos;
              const separateY = (overlap / 2) * sin;
              s1.x -= separateX;
              s1.y -= separateY;
              s2.x += separateX;
              s2.y += separateY;
            }
          }
        }

        return newShapes;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [shapes.length]);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      router.push('/feed');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await db.auth.sendMagicCode({ email });
      setSentEmail(true);
    } catch (err) {
      setError('Failed to send magic code. Please try again.');
      console.error('Sign in error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = (e.target as HTMLFormElement).code.value;
    setIsLoading(true);
    setError('');

    try {
      await db.auth.signInWithMagicCode({ email, code });
      // Redirect will happen via useEffect when user state updates
    } catch (err) {
      setError('Invalid code. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-dark">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-dark flex items-center justify-center px-4 overflow-hidden relative">
      {/* Animated background elements with physics */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {shapes.map(shape => (
          <div
            key={shape.id}
            className="absolute rounded-full opacity-[0.03]"
            style={{
              left: `${shape.x}%`,
              top: `${shape.y}%`,
              width: `${shape.size}px`,
              height: `${shape.size}px`,
              background: shape.gradient,
              transform: `translate(-50%, -50%) scale(${shape.scaleX}, ${shape.scaleY})`,
              transition: 'transform 0.05s ease-out',
            }}
          />
        ))}
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo/Brand section with animation */}
        <div className="text-center mb-8 fade-in-up">
          <div className="inline-block mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg scale-in">
              <span className="text-4xl">🎭</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Meme Generator
          </h1>
          <p className="text-text-secondary">
            Create and share amazing memes
          </p>
        </div>

        {/* Sign in card with animation */}
        <div className="bg-bg-panel rounded-2xl shadow-2xl p-8 border border-border-color fade-in-up" style={{ animationDelay: '0.1s' }}>
          {!sentEmail ? (
            <>
              <h2 className="text-2xl font-semibold text-text-primary mb-6">
                Sign In
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    disabled={isLoading}
                    className="w-full px-4 py-3 bg-bg-dark border border-border-color rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-primary/10 border border-primary rounded-lg text-primary text-sm slide-in">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Sending...
                    </span>
                  ) : (
                    'Send Magic Link'
                  )}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-text-muted">
                  We'll send you a magic code to sign in
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 pulse">
                  <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold text-text-primary mb-2">
                  Check Your Email
                </h2>
                <p className="text-text-secondary">
                  We sent a magic code to<br />
                  <span className="text-primary font-medium">{email}</span>
                </p>
              </div>

              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label htmlFor="code" className="block text-sm font-medium text-text-secondary mb-2">
                    Verification Code
                  </label>
                  <input
                    id="code"
                    name="code"
                    type="text"
                    placeholder="Enter 6-digit code"
                    required
                    disabled={isLoading}
                    maxLength={6}
                    className="w-full px-4 py-3 bg-bg-dark border border-border-color rounded-lg text-text-primary text-center text-2xl tracking-widest placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-primary/10 border border-primary rounded-lg text-primary text-sm slide-in">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Verifying...
                    </span>
                  ) : (
                    'Verify & Sign In'
                  )}
                </button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={() => {
                    setSentEmail(false);
                    setError('');
                  }}
                  className="text-sm text-text-secondary hover:text-primary transition-colors"
                >
                  Use a different email
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer text */}
        <div className="text-center mt-8 fade-in-up" style={{ animationDelay: '0.2s' }}>
          <p className="text-sm text-text-muted">
            By signing in, you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>
  );
}
