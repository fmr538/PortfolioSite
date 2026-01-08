import { OrganicBackground } from './OrganicBackground';

export function NewAboutSection() {
  return (
    <section
      id="about"
      className="min-h-screen bg-black-600 text-white relative overflow-hidden"
    >
      
      <div className="relative z-10 container mx-auto px-6 py-20 md:ml-64">
        <div className="max-w-3xl">
          <h2 className="text-6xl mb-8">About</h2>
          
          <div className="space-y-6 text-lg leading-relaxed">
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
              ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
              aliquip ex ea commodo consequat.
            </p>
            
            <p>
              Duis aute irure dolor in reprehenderit in voluptate velit esse
              cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
              cupidatat non proident, sunt in culpa qui officia deserunt mollit
              anim id est laborum.
            </p>
            
            <p>
              Sed ut perspiciatis unde omnis iste natus error sit voluptatem
              accusantium doloremque laudantium, totam rem aperiam, eaque ipsa
              quae ab illo inventore veritatis et quasi architecto beatae vitae
              dicta sunt explicabo.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-4xl mb-2">5+</div>
              <div className="text-sm opacity-80">Years Experience</div>
            </div>
            <div>
              <div className="text-4xl mb-2">50+</div>
              <div className="text-sm opacity-80">Projects Done</div>
            </div>
            <div>
              <div className="text-4xl mb-2">30+</div>
              <div className="text-sm opacity-80">Happy Clients</div>
            </div>
            <div>
              <div className="text-4xl mb-2">10+</div>
              <div className="text-sm opacity-80">Awards Won</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
