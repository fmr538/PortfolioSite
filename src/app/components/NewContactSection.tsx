import { useState } from 'react';
import { Send } from 'lucide-react';

export function NewContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    alert('Message sent! I will get back to you soon.');
    setFormData({ name: '', email: '', message: '' });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <section
      id="contact"
      className="min-h-screen bg-black text-white relative overflow-hidden"
    >
      <div className="relative z-10 container mx-auto px-6 py-20 md:ml-64">
        <h2 className="text-6xl mb-4 text-orange-500">Contact</h2>
        <p className="text-gray-400 mb-12 max-w-2xl">
          Get in touch for collaborations, projects, or just to say hello.
        </p>

        <div className="grid md:grid-cols-2 gap-12 max-w-4xl">
          {/* Contact Form */}
          <div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Your Name"
                  className="w-full bg-transparent border-b-2 border-zinc-700 focus:border-orange-500 py-3 outline-none transition-colors"
                />
              </div>

              <div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Your Email"
                  className="w-full bg-transparent border-b-2 border-zinc-700 focus:border-orange-500 py-3 outline-none transition-colors"
                />
              </div>

              <div>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Your Message"
                  className="w-full bg-transparent border-b-2 border-zinc-700 focus:border-orange-500 py-3 outline-none resize-none transition-colors"
                />
              </div>

              <button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-full transition-colors flex items-center gap-2"
              >
                <span>Send Message</span>
                <Send size={18} />
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <div>
              <h3 className="text-sm text-gray-500 mb-2">EMAIL</h3>
              <a
                href="mailto:your.email@example.com"
                className="text-xl hover:text-orange-500 transition-colors"
              >
                your.email@example.com
              </a>
            </div>

            <div>
              <h3 className="text-sm text-gray-500 mb-2">PHONE</h3>
              <a
                href="tel:+1234567890"
                className="text-xl hover:text-orange-500 transition-colors"
              >
                +1 (234) 567-890
              </a>
            </div>

            <div>
              <h3 className="text-sm text-gray-500 mb-2">SOCIAL</h3>
              <div className="space-y-2">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:text-orange-500 transition-colors"
                >
                  LinkedIn
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:text-orange-500 transition-colors"
                >
                  GitHub
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:text-orange-500 transition-colors"
                >
                  Twitter
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
